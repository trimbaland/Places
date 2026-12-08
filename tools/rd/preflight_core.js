/* R2 candidate detectors. Pure JS, no Three dependency. All units metres. */
(function(root){
 'use strict';
 const overlap=(a,b,i)=>Math.max(0,Math.min(a.hi[i],b.hi[i])-Math.max(a.lo[i],b.lo[i]));
 const size=a=>a.hi.map((v,i)=>v-a.lo[i]);
 const center=a=>a.hi.map((v,i)=>(v+a.lo[i])/2);
 const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 const mat=a=>String(a.mat||a.name||'');
 const wall=a=>/wall|shell|partition|plasterwall|facade|gePlaster|gePaint|stPlas/i.test(mat(a))&&size(a)[1]>1.2;
 const prop=a=>/cush|pillow|velvet|linen|damask|sabra|silk|chair|sofa|console|desk|case|table|bench|stool|vase|pot|book|lamp|seat|uphol|grVel|grDam|geVel|geDam|stLin|grCedar|geMarq/i.test(mat(a));
 const cushion=a=>/cush|pillow|velvet|linen|damask|sabra|silk|grVel|grDam|geVel|geDam|stLin/i.test(mat(a));
 function issue(kind,at,label,score,detail){return{kind,at,label,score,detail};}
 function geometry(parts){
  const out=[], supports=parts.filter(a=>{const d=size(a);return d[0]>.07&&d[2]>.07&&d[1]<1.5;});
  const walls=parts.filter(a=>{const d=size(a);return wall(a)&&Math.min(d[0],d[2])<.35&&Math.max(d[0],d[2])>.7;});
  // Spatial buckets avoid scanning the full place for every small part.
  const bins=new Map(),wide=[];
  for(const b of supports){const x0=Math.floor(b.lo[0]),x1=Math.floor(b.hi[0]),z0=Math.floor(b.lo[2]),z1=Math.floor(b.hi[2]);
   if((x1-x0+1)*(z1-z0+1)>64){wide.push(b);continue;}
   for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const k=x+','+z; if(!bins.has(k))bins.set(k,[]);bins.get(k).push(b);}
  }
  for(const a of parts){const d=size(a),c=center(a);if(!prop(a)||wall(a)||d.some(v=>v<.025)||Math.max(...d)>3.5)continue;
   if(d[0]<1.3&&d[2]<1.3&&d[1]<.85){
    const near=new Set(wide);for(let x=Math.floor(a.lo[0]);x<=Math.floor(a.hi[0]);x++)for(let z=Math.floor(a.lo[2]);z<=Math.floor(a.hi[2]);z++)for(const b of bins.get(x+','+z)||[])near.add(b);
    let best=null;
    for(const b of near){if(a===b||b.lo[1]>=a.lo[1]-.004||b.hi[1]>c[1]+.04)continue;
     const frac=overlap(a,b,0)*overlap(a,b,2)/(d[0]*d[2]);const gap=a.lo[1]-b.hi[1];
     if(frac<.30||gap<-.16||gap>.35)continue;
     if(!best||Math.abs(gap)<Math.abs(best.gap))best={b,gap,frac};
    }
    if(best&&(best.gap>.0051||best.gap<-.0151)){
     const k=best.gap>0?'floating':'sunk';out.push(issue(k,c,mat(a),cushion(a)?80:55,Math.round(best.gap*1000)+'mm vs '+mat(best.b)+' (bounds proxy)'));
    }
   }
   if(cushion(a) && d[1]>.12 && d[1]<.85){
    const near=bins.get(Math.floor(c[0])+','+Math.floor(c[2]))||[];
    for(const b of near){if(a===b||!/back|seat|sofa|uphol/i.test(mat(b)))continue;const w=size(b);const axis=w[0]<w[2]?0:2,other=2-axis;
      if(w[axis]>.35||w[1]<.30||w[1]<w[axis]*1.5||overlap(a,b,1)<.10||overlap(a,b,other)<.12)continue;
      const pen=overlap(a,b,axis);if(pen>.0151)out.push(issue('cushion-back',c,mat(a),78,Math.round(pen*1000)+'mm bounds overlap with '+mat(b)+' (tilt review)'));
    }
   }
   for(const b of walls){const w=size(b),axis=w[0]<w[2]?0:2,other=2-axis,mid=center(b)[axis];
    if(overlap(a,b,1)<.08||overlap(a,b,other)<.06)continue;
    const cross=Math.min(mid-a.lo[axis],a.hi[axis]-mid);
    if(cross>.0201)out.push(issue('through-wall',c,mat(a),85,Math.round(cross*1000)+'mm across '+mat(b)+' centre plane (bounds proxy)'));
   }
  }
  return out;
 }
 function cards(items,seats){
  const out=[],bins=new Map(),R=2.4;
  for(const a of items){const x=Math.floor(a.at[0]/R),z=Math.floor(a.at[2]/R);
   for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(const b of bins.get((x+dx)+','+(z+dz))||[]){
    const d=Math.hypot(a.at[0]-b.at[0],a.at[2]-b.at[2]);if(d<R)out.push(issue('card-pair',a.at,a.name,60,d.toFixed(2)+'m from '+b.name));
   }
   const k=x+','+z;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(a);
   let closest=null;for(const s of seats){const d=dist(a.at,s.at);if(d<6&&(!closest||d<closest.d))closest={s,d};}
   if(closest)out.push(issue('card-near-seat',a.at,a.name,75,closest.d.toFixed(2)+'m from '+closest.s.id));
  }return out;
 }
 function fringe(data,w,h){
  let edge=0,bad=0;for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=4*(y*w+x),a=data[i+3];if(a<12||a>245)continue;
   if(![-4,4,-4*w,4*w].some(o=>data[i+o+3]<12))continue;edge++;
   const c=[data[i],data[i+1],data[i+2]];if(Math.min(...c)>175&&Math.max(...c)-Math.min(...c)<28)bad++;
  }return{edge,bad,ratio:edge?bad/edge:0};
 }
 function doorway(grid,objects){
  const {nx,nz,res,x0,z0,walk}=grid, out=[],found=[];
  const at=(i,j)=>i>=0&&j>=0&&i<nx&&j<nz&&walk[j*nx+i]===1;
  const width=(i,j,dx,dz,cap)=>{let a=0,b=0;while(a<cap&&at(i-(a+1)*dx,j-(a+1)*dz))a++;while(b<cap&&at(i+(b+1)*dx,j+(b+1)*dz))b++;return a+b+1;};
  const cap=Math.ceil(1.5/res),reach=Math.ceil(.9/res);
  for(let j=reach;j<nz-reach;j++)for(let i=reach;i<nx-reach;i++){
   if(!at(i,j))continue;
   for(const axis of [0,1]){const dx=axis===0?1:0,dz=1-dx;const n=width(i,j,dz,dx,cap);
    if(n*res>1.05||n*res<res||!at(i-dx,j-dz)||!at(i+dx,j+dz))continue;
    if(width(i-dx*reach,j-dz*reach,dz,dx,cap)*res<n*res+.45||width(i+dx*reach,j+dz*reach,dz,dx,cap)*res<n*res+.45)continue;
    if(!at(i-dx*reach,j-dz*reach)||!at(i+dx*reach,j+dz*reach))continue;
    const x=x0+(i+.5)*res,z=z0+(j+.5)*res;
    if(found.some(q=>Math.hypot(q.x-x,q.z-z)<.7))continue;
    found.push({x,z,axis,width:n*res});
    for(const o of objects){const c=center(o),half=size(o).map(v=>v/2),along=axis===0?0:2,across=2-along,p=[x,0,z];
     if(Math.abs(c[along]-p[along])<.9+half[along]&&Math.abs(c[across]-p[across])<n*res/2+half[across])
      out.push(issue('doorway',c,mat(o),90,'within 0.9m of inferred passage '+x.toFixed(2)+','+z.toFixed(2)+' (review)'));
    }
   }
  }return{issues:out,passages:found};
 }
 function rank(items,spots,limit=39){
  const seen=new Set();return items.sort((a,b)=>b.score-a.score).filter(a=>{const k=a.kind+'|'+a.label+'|'+a.at.map(v=>Math.round(v*10)).join(',');if(seen.has(k))return false;seen.add(k);return true;}).slice(0,limit).map(a=>{let nearest=null;for(const s of spots){const d=dist(a.at,s.at);if(!nearest||d<nearest.d)nearest={id:s.id,d};}return{...a,spot:nearest?nearest.id:'-',distance:nearest?nearest.d:null};});
 }
 root.RDPreflight={geometry,cards,fringe,doorway,rank,issue};
})(typeof module!=='undefined'?module.exports:window);
