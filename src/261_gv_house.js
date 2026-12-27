// 261 • The east face of an imaginary rock hotel above Göreme.
// The terrace is ten metres wide. The suite, including both window bays, is cut out of
// the rock on the uphill side. The arch openings go all the way through the masonry.
const GV = { ready: false, lamps: [], steam: [], deck: 0, heat: 1, wind: 0, fade: 0, tex: {} };
function gvTextures() {
  const tiles={};
  for(const name of [...Object.keys(GV_TEXP),'mahog','brass','linen','velvet','leather','marble']) {
    const card=name==='olive'||name==='cypress';
    const fabric=['kilim','sabra','rabat','velvet','damask','silkG','linen'].includes(name);
    tiles[name]=['gv_'+name,card?{keep:true,imgOnly:true}:{k:fabric?.53:name==='limeS'?1.0:.63,rough:phRough(fabric?.94:.78,.15)}];
  }
  return phLoad(GV_TEXP,tiles,GV.tex);
}
function gvMats(){
  const T=(n,t,tile,c,extra)=>kitTM('gv'+n,'gv_'+t,Object.assign({tile,color:c,envMapIntensity:.22},extra),{key:'gvTile'},c);
  const F=(n,c,r,extra)=>stdMat('gv'+n,Object.assign({color:c,roughness:r,envMapIntensity:.29},extra),{key:'gvSolid'});
  T('Tuff','limestone',2.74,0xffe7c7); T('Stone','trav',1.64,0xffe2bf);
  MATS.gvTuff.shadowSide=THREE.DoubleSide;   // no strip of sun under the back wall (as Lisbon, v67)
  T('Pave','limestone',1.13,0xffe4c9); T('Ivory','tadel',2.2,0xffead5);
  T('Vault','limestone',3.31,0xffe8cb,{cast:false});
  T('Carving','cedar',.88,0xc79977); T('Wood','mahog',1.04,0xe7be96);
  T('Cedar','wicker',.7,0xddb189); T('Teal','zellige',.57,0x8fbec0,{roughness:.65});
  T('Brass','brass',.38,0xffd294,{metalness:.58,roughness:.48,envMapIntensity:.67});
  T('Copper','brass',.67,0xffb392,{metalness:.36,roughness:.51,envMapIntensity:.71,side:THREE.DoubleSide});
  T('Tray','tray',.8,0xffe7b5,{metalness:.36,roughness:.54});
  T('Linen','linen',.55,0xfff9ea); T('Damask','damask',.52,0xffcf9a);
  T('Rug','rabat',2.42,0xffebce); T('Kilim','kilim',1.21,0xffe5cc);
  T('Stripe','sabra',.55,0xffecd4); T('Silk','silkG',.5,0xffe191);
  T('Wine','velvet',.76,0xdc8e87); T('Leather','leather',.62,0x905739);
  T('Ash','charlog',.3,0x452a24); T('Coals','embers',.55,0x49271d,{emissive:0xff550e,emissiveMap:TEX.gv_embers.map});
  F('Joint',0x88674b,.92); F('Iron',0x37292a,.55,{metalness:.45});
  F('Dish',0xfffae7,.23); F('Blue',0x125566,.28); F('WineGlaze',0x8d3522,.31);
  F('Pot',0xb66541,.91); F('Flour',0xf3cb8c,.92); F('Food',0xffffff,.72,{vertexColors:true});
  F('Honey',0xd57209,.26); F('Tea',0x682b14,.25,{emissive:0x9a3b13,emissiveIntensity:.10});
  F('Glass',0xffe6ba,.08,{metalness:.2,transparent:true,opacity:.26,depthWrite:false,envMapIntensity:.82,cast:false});
  for(const key of ['0','1','3']) F('Glow'+key,0xffd7a1,.7,{emissive:0xffb255,cast:false});
  F('Cream',0xffeecb,.77); F('Wax',0xdcae75,.6);
  // Distant leaves use cutouts from the Rome and Riad sheets, with coverage-safe mipmaps.
  for(const k of ['olive','cypress']){
    const t=kitImgTex(PH_IMG[k]), a=alphaMipTex(t,.41,t)||t;
    const m=new THREE.MeshLambertMaterial({color:col(0x90956d),map:a,alphaTest:.32,side:THREE.DoubleSide});
    m.alphaToCoverage=true; m.name='gv'+k; m.userData.cast=false; MATS[m.name]=m;
  }
}
function gvAdd(g,m,x,y,z,rx,ry,rz,o){ return SB.add(g,typeof m==='string'?MATS['gv'+m]:m,mtx(x,y,z,rx,ry,rz),o); }
function gvBox(m,x,y,z,w,h,d,ry){return gvAdd(boxG(w,h,d),m,x,y,z,0,ry);}
function gvUV(g) {
  const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;
  for(let i=0;i<p.count;i++){
    const X=Math.abs(n.getX(i)),Y=Math.abs(n.getY(i)),Z=Math.abs(n.getZ(i));
    if(Y>=Math.max(X,Z)) u.setXY(i,p.getX(i),p.getZ(i));
    else u.setXY(i,X>Z?p.getZ(i):p.getX(i),p.getY(i));
  }
  g.userData.metric=true; return g;
}
function gvRound(m,x,y,z,w,h,d,r,ry,rx,rz){ return gvAdd(gvUV(roundBoxG(w,h,d,r,3)),m,x,y,z,rx,ry,rz); }
function gvCyl(m,x,y,z,rt,rb,h,n){ return gvAdd(cylG(rt,rb,h,n||20),m,x,y,z); }
function gvTurn(m,x,y,z,pts,n,scaleZ){
  const g=kitLathe(pts,n||24,TAU*Math.max(...pts.map(v=>v[0])),Math.max(...pts.map(v=>v[1])));
  if(scaleZ)g.scale(1,1,scaleZ);
  if(m==='Tray'){ const p=g.attributes.position,u=g.attributes.uv; for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/.608,.5+p.getZ(i)/.608); }
  else g.userData.metric=true; return gvAdd(g,m,x,y,z);
}
function gvRing(m,x,y,z,r,t,rx,ry,sz) {
  const g=new THREE.TorusGeometry(r,t,6,r>.45?48:26);
  if(sz)g.scale(1,sz,1);
  return gvAdd(g,m,x,y,z,rx===undefined?PI/2:rx,ry);
}
function gvBall(m,x,y,z,a,b,c,colour,n){
  const g=new THREE.SphereGeometry(1,n||12,8);g.scale(a,b,c);
  return gvAdd(g,m,x,y,z,0,0,0,colour?{color:col(colour)}:undefined);
}
function gvRod(m,a,b,r,n){addRod(SB,MATS['gv'+m],a,b,r,n||9);}
function gvPillow(m,x,y,z,w,h,d,rx,ry,rz) {
  const g=kitPillowG(w,h,d),p=g.attributes.position,u=g.attributes.uv;
  for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i),p.getY(i)+.33*p.getZ(i));
  g.userData.metric=true; return gvAdd(g,m,x,y,z,rx,ry,rz);
}
function gvRug(m,x,y,z,w,d,a) {
  const P=kitP(SB,x,y,z,a);
  P(boxG(w,.017,d),MATS.gvWine,0,.0085,0);
  P(planeUV(w,d,[0,0,1,1]),MATS['gv'+m],0,.025,0,-PI/2);
  const r=mulberry32(203);
  for(const s of [-1,1]) for(let i=0;i<w-.03;i+=.037)
    P(boxG(.021,.012,.09+r()*.053),MATS.gvCream,i+.02-w*.5,.014,s*(d/2+.037),0,r()*.31-.155);
}
// Genuine masonry arch with separate wedge-shaped voussoirs. The profile of the reveal
// is the same curve as the aperture. UVs follow the stone rather than stretching over it.
function gvArchTop(cx,cy,rx,ry,steps,rev){
  const a=[];for(let i=0;i<=steps;i++){
    const q=(rev?i:steps-i)*PI/steps;
    a.push(new THREE.Vector2(cx+rx*Math.cos(q),cy+ry*Math.sin(q)));
  } return a;
}
function gvSlab(s,z,d,m){
  const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,steps:1,curveSegments:26});
  return gvAdd(gvUV(g),m,0,0,z);
}
function gvTrim(cx,cy,r,h,z,t,bottom,mat){
  const n=17;
  for(let i=0;i<n;i++){
    const a=PI*i/n+.004,b=PI*(i+1)/n-.004, k=i===8?1.34:1, P=[];
    for(const [q,d] of [[a,0],[b,0],[b,t*k],[a,t*k]])P.push(new THREE.Vector2(cx+(r+d)*Math.cos(q),cy+(h+d)*Math.sin(q)));
    gvSlab(new THREE.Shape(P),z-(i===8?.022:0),.125,i%3===0?'Stone':mat);
  }
  for(const s of [-1,1]){
    const x=cx+s*(r+.5*t), a=cy-bottom;
    // Extend the hidden post 2.5 mm into the plinth; its lower face was
    // only 2.5 mm away from the adjacent stone base. Keep the top intact.
    gvBox(mat,x,cy-a*.5-.00125,z+.057,t-.017,a-.0095,.116);
    gvBox('Stone',x,cy-.055,z+.041,t+.105,.107,.18);
    gvBox('Stone',x,bottom+.088,z+.037,t+.07,.159,.189);
  }
}
function gvShell(){
  // Terrace pavers with shallow joints and independent texture origins.
  gvBox('Joint',0,-.191,-2.62,10.48,.29,5.4);
  for(let j=0;j<8;j++)for(let i=0;i<10;i++)gvBox('Pave',(i-4.5)*1.04,-.026,-.3375-j*.675,1.034,.052,.669);
  gvBox('Tuff',0,-8.23,.6,10.56,15.78,12.02);
  gvBox('Stone',0,-.245,-5.385,10.84,.255,.24);
  for(const s of [-1,1]){
    gvBox('Tuff',s*5.155,.436,-2.57,.31,1.03,5.38);
    gvBox('Stone',s*5.155,.975,-2.56,.36,.078,5.4);
    gvBox('Tuff',s*4.86,1.97,3.32,.52,3.96,5.96);
  }
  gvBox('Tuff',0,.244,-5.292,10.57,.612,.244);
  for(let i=0;i<12;i++)gvBox('Stone',(i-5.5)*.88,.591,-5.283,.873,.082,.304);
  gvBox('Pave',0,-.119,3.15,10.2,.238,6.34);
  gvBox('Tuff',0,2.1,6.36,10.06,4.24,.36);
  gvBox('Stone',0,4.29,3.38,10.13,.33,6.27);
  const v=(x,y)=>new THREE.Vector2(x,y);
  const wall=new THREE.Shape([v(-5.09,-.045),v(-1.16,-.045),...gvArchTop(0,1.99,1.16,1.04,34),
     v(1.16,-.045),v(5.09,-.045),v(5.09,4.19),v(-5.09,4.19)]);
  for(const x of [-2.96,2.96]){
    wall.holes.push(new THREE.Path([v(x-1,.55),...gvArchTop(x,1.77,1,.92,32),v(x+1,.55)]));
    gvTrim(x,1.77,1,.92,-.095,.169,.55,'Stone');
    // Shorten sill 2 mm at each end: the inner post side was only 2.5 mm away.
    gvBox('Stone',x,.535,.17,2.276,.115,.9);
  }
  gvSlab(wall,0,.49,'Tuff'); gvTrim(0,1.99,1.16,1.04,-.123,.207,0,'Stone');
  gvTrim(0,1.99,1.16,1.04,.45,.184,0,'Stone');
  for(const x of [-2.96,2.96])gvTrim(x,1.77,1,.92,.44,.151,.55,'Stone');
  // Barrel vault with low springing stones, two raised ribs and a bead of oak.
  for(const [z,d,r,h,m] of [[.49,5.69,4.62,1.86,'Vault'],[1.16,.155,4.55,1.745,'Stone'],[5.77,.155,4.55,1.745,'Stone']]){
    const path=[...gvArchTop(0,2.2,r,h,42),...gvArchTop(0,2.2,r+.14,h+.135,42,true)];
    gvSlab(new THREE.Shape(path),z,d,m);
  }
  for(const s of [-1,1]){
    gvBox('Stone',s*4.565,2.18,3.33,.107,.174,5.66);
    gvBox('Wood',s*4.554,.119,3.32,.105,.17,5.64);
  }
  gvBox('Carving',0,3.49,-.072,10.3,.32,.172);
  gvBox('Wood',0,3.705,-.16,10.63,.148,.49);
  for(let i=-16;i<=16;i++)gvBox('Wood',i*.31,3.578,-.232,.105,.098,.25);
  gvBox('Tuff',0,4.04,.07,10.48,.63,.61);
  gvBox('Stone',0,4.428,.07,10.55,.105,.71);
  cover(-5,0,5,6.45,() => 3.5);
  // A pair of narrow, recessed timber screens, the carved shutters held back.
  for(const x of [-2.96,2.96])for(const s of [-1,1]){
    gvBox('Carving',x+s*1.41,1.245,-.068,.398,1.238,.09);
    for(const dy of [-.47,.47])gvBox('Brass',x+s*1.41,1.245+dy,-.124,.397,.043,.018);
  }
  // Down the face below the terrace. The outlook at the parapet includes nearby windows.
  for(let k=0;k<3;k++)for(let j=0;j<5;j++){
    const x=(j-2)*2.02,y=-2.28-k*3.1;
    gvBox('Wood',x,y,-5.43,1.15,1.82,.095); gvBox('Glow3',x,y,-5.49,.98,1.64,.055);
    gvBox('Iron',x,y,-5.522,.045,1.68,.041); gvBox('Stone',x,y-.97,-5.545,1.32,.14,.322);
  }
}

// The vault and textiles are matt. Retain the directional shadow, room and baked
// light, but do not integrate a specular environment or sample a second gloss map
// on these surfaces. Brass, glazed tile, water and glass keep their reflections.
function gvMatt(m) {
  if(!m || !m.isMeshStandardMaterial || m.userData.gvMatt)return;
  m.userData.gvMatt=true;
  const before=m.onBeforeCompile, key=m.customProgramCacheKey.bind(m);
  m.roughnessMap=null; m.normalMap=null; m.roughness=.91;
  if(m.map)m.map.anisotropy=1;
  m.onBeforeCompile=(sh,r)=>{
    before(sh,r);
    const diffuse=`
#include <lights_physical_pars_fragment>
void gvDiffuse(const in IncidentLight light, const in GeometricContext geo,
               const in PhysicalMaterial surf, inout ReflectedLight acc) {
  vec3 incoming = max(dot(geo.normal,light.direction),0.)*light.color;
  #ifdef PHYSICALLY_CORRECT_LIGHTS
    incoming *= RECIPROCAL_PI;
  #endif
  acc.directDiffuse += incoming*surf.diffuseColor;
}
#undef RE_Direct
#define RE_Direct gvDiffuse
`;
    sh.fragmentShader=sh.fragmentShader
      .replace('#include <lights_physical_pars_fragment>',()=>diffuse)
      .replace('#include <lights_fragment_maps>','')
      .replace('#include <lights_fragment_end>','RE_IndirectDiffuse(irradiance,geometry,material,reflectedLight);')
      .replace(PATCH_HAZE,'');
  };
  m.customProgramCacheKey=()=>key()+'gvMatt';
}
function gvDrawOrder(){
  // Batches are ordered from foreground to background so that the depth buffer
  // rejects the village and the sky behind the vault, walls and furniture.
  skyMesh.renderOrder=12;
  for(const n of ['Tuff','Stone','Pave','Vault','Ivory','Carving','Wood','Cedar',
      'Linen','Damask','Rug','Kilim','Stripe','Silk','Wine','Leather','Ash',
      'Food','Cream','Pot','Joint','Flour','Wax'])gvMatt(MATS['gv'+n]);
  scene.traverse(o=>{
    if(!o.isMesh||o.material.transparent)return;
    const k=o.name;
    if(/^gvVillage/.test(k))o.renderOrder=/earth|cob/.test(k)?5.5:5;
    else if(/^gvValley0/.test(k))o.renderOrder=7;   // the open ground last: ridges and houses cover much of it
    else if(/^gvValley/.test(k))o.renderOrder=/gvBasin/.test(k)?6:5;
    else if(/^gv(Balloon|Basket|Rigging|Stays|Burner)/.test(k))o.renderOrder=4;
    else if(/^static:gv(Tuff|Stone|Pave|Vault|Ivory)/.test(k))o.renderOrder=2;
    else if(k==='static:kitLeafV'||k==='static:kitFlowerV')gvMatt(o.material);
  });
}
