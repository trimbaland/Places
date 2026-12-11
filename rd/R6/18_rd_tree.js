/* R6 candidate trees: static world-oriented foliage, seeded, load-time only.
   No place hooks. Claude owns placement, collisions, far cards and art approval. */
const RD_TREE_SPEC=Object.freeze({
 olive:{width:.44,base:.24,bark:0x756a59,leaf:0x83966a,shape:'olive',branches:9},
 stonePine:{width:.48,base:.62,bark:0x745b47,leaf:0x486548,shape:'umbrella',branches:10},
 italianCypress:{width:.14,base:.12,bark:0x615745,leaf:0x36543b,shape:'spire',branches:12},
 datePalm:{width:.40,base:.80,bark:0x8b775e,leaf:0x728c46,shape:'date',branches:12},
 fanPalm:{width:.30,base:.78,bark:0x887456,leaf:0x668345,shape:'fan',branches:12},
 planeBare:{width:.42,base:.27,bark:0xa49d87,leaf:0x80934c,shape:'bare',branches:9},
 plane:{width:.43,base:.27,bark:0xa49d87,leaf:0x668447,shape:'round',branches:9},
 birchSnow:{width:.25,base:.33,bark:0xd6d2c5,leaf:0xe4e7eb,shape:'snow',branches:12},
 holmOak:{width:.44,base:.23,bark:0x615b4d,leaf:0x526a45,shape:'round',branches:9},
 orange:{width:.36,base:.20,bark:0x81745a,leaf:0x496c36,shape:'round',branches:8},
 lemon:{width:.34,base:.22,bark:0x81745a,leaf:0x5d793b,shape:'round',branches:8}
});
function rdTreeRng(seed){let x=(Number(seed)>>>0)||1;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};}
function rdTreeMaterials(species){
 const s=RD_TREE_SPEC[species];if(!s)throw Error('Unknown species '+species);
 const bk='rdTreeBark_'+species,lf='rdTreeLeaf_'+species;
 if(!MATS[bk]){
  const bark=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.95});bark.name=bk;
  patchStd(bark,{key:bk});MATS[bk]=bark;
 }
 if(s.shape==='bare')return {bark:MATS[bk],leaf:null};
 if(!MATS[lf]){
  const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d'),rng=rdTreeRng(1739);
  // Alpha cutout painted from simple leaf/twig shapes, no white background.
  c.lineCap='round';c.strokeStyle='#706347';c.lineWidth=1.8;
  const needle=s.shape==='umbrella'||s.shape==='spire',palm=s.shape==='date'||s.shape==='fan',snow=s.shape==='snow';
  const ellipse=(x,y,rx,ry,a,fill)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,a,0,Math.PI*2);c.fill();};
  const leaf=(x,y,rx,ry,a)=>{const l=65+Math.floor(rng()*32);ellipse(x,y,rx,ry,a,'rgb('+l+'%,'+l+'%,'+l+'%)');};
  if(palm){
   if(s.shape==='date'){c.beginPath();c.moveTo(64,123);c.quadraticCurveTo(62,64,64,4);c.stroke();
    for(let i=0;i<24;i++){const y=8+i*4.7,w=47*Math.sin(Math.PI*(i+1)/26);for(const side of [-1,1])leaf(64+side*w*.50,y+4,w*.56,2.1,side*.50);}}
   else{for(let i=0;i<17;i++){const a=-1.43+i*2.86/16,dx=Math.sin(a),dy=-Math.cos(a);leaf(64+dx*31,111+dy*50,3.9,46,a);}}
  }else if(snow){for(let i=0;i<45;i++){const a=rng()*6.283,r=Math.sqrt(rng())*49;ellipse(64+Math.cos(a)*r,64+Math.sin(a)*r*.65,5+rng()*8,2+rng()*4,a,'#f3f5f7');}}
  else {
   for(let k=0;k<9;k++){const a=k*2.39996+rng()*.4,len=30+rng()*24,dx=Math.cos(a),dy=Math.sin(a);
    c.beginPath();c.moveTo(64,64);c.lineTo(64+dx*len,64+dy*len);c.stroke();
    for(let i=1;i<=8;i++){const t=i/9;for(const side of [-1,1]){const px=64+dx*len*t-dy*side*(3+rng()*6),py=64+dy*len*t+dx*side*(3+rng()*6);
      if(needle)leaf(px,py,9,1.4,a+side*.65);
      else if(species==='plane'){const angle=a+side*.75;c.fillStyle='#dedede';c.beginPath();for(let q=0;q<10;q++){const th=angle+q*Math.PI/5,rad=q%2===0?7:3.5,xx=px+Math.cos(th)*rad,yy=py+Math.sin(th)*rad;q?c.lineTo(xx,yy):c.moveTo(xx,yy);}c.closePath();c.fill();}
      else leaf(px,py,s.shape==='olive'?6.8:5.4,s.shape==='olive'?2.1:3.3,a+side*.75);}}
   }
  }
  const map=alphaMipTex(cv,.45);const m=new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.92,side:THREE.DoubleSide,alphaTest:.45});
  m.name=lf;m.userData.cast=false; // no unmatched moving shadow; bark still casts.
  patchStd(m,{key:lf,wind:'palm',a2c:true,noWet:true});MATS[lf]=m;
 }
 return {bark:MATS[bk],leaf:MATS[lf]};
}
function rdTreeGeometry(species,h,seed=1,lod='near'){
 const s=RD_TREE_SPEC[species];if(!s||!['near','mid'].includes(lod)||!Number.isFinite(h)||h<.5||h>35)throw Error('bad tree options');
 const near=lod==='near',rng=rdTreeRng(seed),r=()=>rng(),TAU=2*Math.PI,phase=r()*TAU;
 const V=(x,y,z)=>new THREE.Vector3(x,y,z),trunk=[],leaves=[],ends=[];
 const bark=new THREE.Color(s.bark).convertSRGBToLinear(),leaf=new THREE.Color(s.leaf).convertSRGBToLinear(),up=V(0,1,0);
 const sides=near?7:5;
 const shade=(g,color,k,wind=false)=>{const p=g.attributes.position,c=[],w=[],ph=[];for(let i=0;i<p.count;i++){
   const f=k*(.91+.09*Math.sin(p.getX(i)*11+p.getZ(i)*9+p.getY(i)*4));
   c.push(color.r*f,color.g*f,color.b*f);
   if(wind){w.push(Math.max(0,p.getY(i)/h)*.45,.28);ph.push(phase);}
  }g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));if(wind){g.setAttribute('aWind',new THREE.Float32BufferAttribute(w,2));g.setAttribute('aPhase',new THREE.Float32BufferAttribute(ph,1));}return g;};
 const rod=(a,b,ra,rb,k=1)=>{
   const d=b.clone().sub(a),len=d.length();if(len<1e-5)return;
   const g=new THREE.CylinderGeometry(rb,ra,len,sides,1,false);
   g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up,d.normalize())));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
   trunk.push(shade(g,bark,k));
 };
 const palm=s.shape==='date'||s.shape==='fan',bare=s.shape==='bare',snow=s.shape==='snow',spire=s.shape==='spire',umbrella=s.shape==='umbrella';
 const width=h*s.width,base=h*s.base,r0=h*(species==='olive'?.043:palm?.026:species==='birchSnow'?.017:.029);
 const top=palm?h*.84:spire?h*.94:umbrella?h*.83:h*.85;
 const bend=species==='olive'?.10:palm?.045:.025,az=r()*TAU;
 const axis=t=>V(Math.cos(az)*h*bend*Math.sin(t*Math.PI*.65),t*top,Math.sin(az)*h*bend*Math.sin(t*Math.PI*.65));
 for(let i=0;i<4;i++)rod(axis(i/4),axis((i+1)/4),r0*(1-i*.17),r0*(1-(i+1)*.17),.88+i*.035);
 if(palm){
   const count=near?14:10,segments=near?6:3,C=axis(1);
   for(let i=0;i<count;i++){
    const a=i*2.399963+r()*.25,L=width*(.72+r()*.25),rise=h*(i%3===0?.15:.07),drop=h*(i%3===1?.14:.08);
    const dx=Math.cos(a),dz=Math.sin(a),p=[],uv=[],idx=[];
    const point=t=>C.clone().add(V(dx*L*t,rise*Math.sin(Math.PI*t)-drop*t*t,dz*L*t));
    for(let j=0;j<=segments;j++){
     const t=j/segments,q=point(t),ww=L*(s.shape==='fan'?.52:.22)*(s.shape==='fan'?(.15+.85*t):Math.sin(Math.PI*t)*.9+.06);
     for(const side of [-1,1]){p.push(q.x-dz*ww*side,q.y-.08*ww,q.z+dx*ww*side);uv.push(side<0?0:1,t);}
     if(j<segments){const k=j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();leaves.push(shade(g,leaf,.73+.24*r(),true));
   }
 }else{
   const count=near?s.branches:Math.min(s.branches,bare?6:8);
   for(let i=0;i<count;i++){
    const f=(i+.5)/count,a=i*2.399963+az+(r()-.5)*.45;
    const cy=spire?base+(h-base)*f:umbrella?h*(.70+.15*f):base+(h-base)*(.35+.48*f);
    const reach=width*(spire?Math.pow(1-f,.65)*(.7+.3*r()):umbrella?.80+.18*r():.48+.48*r());
    const p=axis(Math.min(.96,Math.max(.08,(cy-h*.12)/top))),q=V(Math.cos(a)*reach*.55,cy-h*.075,Math.sin(a)*reach*.55),e=V(Math.cos(a)*reach,cy,Math.sin(a)*reach);
    const rr=r0*(.34-.12*f);
    rod(p,q,rr,rr*.63,.93);rod(q,e,rr*.63,rr*.22,.96);
    ends.push({p:e,r:width*(spire?.40:umbrella?.48:.43),k:.85});
    if(near){
     for(const sign of [-1,1]){const b=a+sign*(.52+.32*r()),tip=e.clone().add(V(Math.cos(b)*width*.28,h*(.035+.07*r()),Math.sin(b)*width*.28));
      rod(q,tip,rr*.37,rr*.08,1);ends.push({p:tip,r:width*.30,k:.95});
      if(bare){const t2=tip.clone().add(V(Math.cos(b+sign*.6)*width*.16,h*.055,Math.sin(b+sign*.6)*width*.16));rod(tip,t2,rr*.13,rr*.035,1);}
     }
    }
   }
   if(!bare){
    // Fixed orientations (never camera-facing). More open interiors and lighter outside.
    const n=near?(snow?7:15):(snow?3:9),card=(p,size,a,tilt,k)=>{
     const g=new THREE.PlaneGeometry(size,size*.82);g.rotateX(tilt);g.rotateY(a);g.translate(p.x,p.y,p.z);leaves.push(shade(g,leaf,k,true));
    };
    for(const e of ends)for(let j=0;j<n;j++){
     const a=r()*TAU,u=r()*2-1,rad=Math.cbrt(r()),rr=e.r*rad,xy=Math.sqrt(1-u*u),p=e.p.clone().add(V(Math.cos(a)*rr*xy,u*rr*(umbrella?.45:.75),Math.sin(a)*rr*xy));
     const size=e.r*(snow?.68:near?.84:1.25)*(.8+.4*r());
     card(p,size,r()*TAU,(r()-.5)*2.6,.52+.43*rad);
    }
   }
 }
 // Sparse visible fruit on citrus, same bark vertex-color batch, no extra draw.
 if(species==='orange'||species==='lemon'){
  const color=new THREE.Color(species==='orange'?0xf29a32:0xe7cb42).convertSRGBToLinear(),count=near?12:2;
  for(let i=0;i<count;i++){const e=ends[Math.floor(r()*ends.length)],radius=species==='orange'?.046:.037,g=new THREE.SphereGeometry(radius,5,3);
   if(species==='lemon')g.scale(.88,1.35,.88);g.translate(e.p.x+(r()-.5)*e.r*.7,e.p.y-e.r*.42,e.p.z+(r()-.5)*e.r*.7);trunk.push(shade(g,color,.92));}
 }
 const combine=gs=>gs.length?mergeGeos(gs):null;
 const b=combine(trunk),l=combine(leaves);for(const g of [...trunk,...leaves])g.dispose();
 const triangles=(b?b.index.count/3:0)+(l?l.index.count/3:0),budget=near?3000:600;
 if(triangles>budget){b?.dispose();l?.dispose();throw Error(species+' exceeds '+lod+' budget: '+triangles);}
 return {bark:b,leaf:l,triangles,seed,lod};
}
function kitTree(B,x,y,z,opts={}){
 const {species='olive',h=5,seed=1,lod='near'}=opts,m=rdTreeMaterials(species),g=rdTreeGeometry(species,h,seed,lod),mat=new THREE.Matrix4().makeTranslation(x,y,z);
 B.add(g.bark,m.bark,mat);g.bark.dispose();if(g.leaf){B.add(g.leaf,m.leaf,mat);g.leaf.dispose();}
 return {triangles:g.triangles,lod,species};
}
