// R6 • Grand Riad pilot, v78. All dependencies are already in Places.
// No frame callbacks, network requests, camera tracking or changes to place files.
const RDGarden = (() => {
  const TAU = 2 * Math.PI;
  const KINDS = ['olive', 'orange'];
  const clamp = x => Math.min(1, Math.max(0, x));
  function random(seed) {
    let n = (seed >>> 0) || 1;
    return () => { n ^= n << 13; n ^= n >>> 17; n ^= n << 5; return (n >>> 0) / 4294967296; };
  }

  // Four distinct patches of actual riad foliage. Keep the original keyed holes,
  // cut away the rectangular edges and remove the big fruit from the orange map.
  // Reuse nearby foliage pixels for fruit so no orange repeats on the planes.
  function atlas(im, species) {
    if (!im?.width || !im.height || !KINDS.includes(species)) throw Error('Missing garden photo: ' + species);
    const olive = species === 'olive', tile = 128;
    const crops = olive ? [[17,109,117],[84,31,119],[270,38,112],[311,127,118]]
                        : [[96,66,98],[163,36,96],[237,84,95],[148,117,98]];
    const cv = document.createElement('canvas'); cv.width = cv.height = 2 * tile;
    const cx = cv.getContext('2d', {willReadFrequently:true});
    for (const [j,[sx,sy,w]] of crops.entries()) {
      const X = (j%2)*tile, Y = (j>>1)*tile;
      cx.drawImage(im,sx*im.width/448,sy*im.height/448,w*im.width/448,w*im.height/448,X,Y,tile,tile);
      const part = cx.getImageData(X,Y,tile,tile), p = part.data, original = p.slice();
      const isFruit = i => original[i] > original[i+1]*1.13 && original[i] > original[i+2]*1.65;
      for (let y=0;y<tile;y++) for (let x=0;x<tile;x++) {
        const i = 4*(x+y*tile), u = (x+.5)/64-1, v = (y+.5)/64-1;
        if (!olive && isFruit(i)) {
          // Deterministic offsets preserve coherent leaf detail inside each hole.
          for (let k=1;k<=12;k++) {
            const q = 4*(((x+43*k)%tile)+((y+29*k)%tile)*tile);
            if (!isFruit(q) && original[q+3]>180) {
              for (let c=0;c<3;c++) p[i+c]=original[q+c];
              break;
            }
          }
        }
        const a = Math.atan2(v,u)+j*2.37;
        const rim = .805+.074*Math.sin(a*5+j)+.048*Math.cos(a*11)
                  +.034*Math.sin(a*23+u)+.023*Math.sin(a*47+j)+.022*Math.sin(v*73+u*35);
        p[i+3] *= clamp((rim-Math.hypot(u,v))/.12)*clamp((.96-Math.max(Math.abs(u),Math.abs(v)))/.08);
      }
      cx.putImageData(part,X,Y);
    }
    return cv;
  }

  // A continuous fluted tube instead of a stack of capped cylinders. The riad's
  // existing library bark runs along the grain. Adjacent rings share vertices.
  function limb(points, radii, sides, phase, gnarl) {
    const T=THREE, p=[], uv=[], colors=[], idx=[], up=new T.Vector3(0,1,0);
    let along=0;
    for (let j=0;j<points.length;j++) {
      const t=j/(points.length-1), c=points[j], r=radii[j];
      if (j) along += c.distanceTo(points[j-1]);
      const dir=points[Math.min(j+1,points.length-1)].clone().sub(points[Math.max(j-1,0)]).normalize();
      const q=new T.Quaternion().setFromUnitVectors(up,dir);
      for (let k=0;k<=sides;k++) {
        const a=TAU*k/sides, f=Math.sin(3*a+phase+3*t)+.52*Math.sin(5*a+phase-4*t);
        const rr=r*(1+gnarl*f*(1-.46*t)), v=new T.Vector3(Math.cos(a)*rr,0,Math.sin(a)*rr).applyQuaternion(q).add(c);
        // Seat the first ring flat on the ground even when the trunk leans.
        if(j===0 && c.y===0)v.y=0;
        p.push(v.x,v.y,v.z);
        uv.push(k/sides+.056*t+.025*f, along/.8+.055*f);
        const b=(.74+.14*f)*(.74+.26*clamp(t*6));
        colors.push(b,b*.88,b*.76);
        if (j && k<sides) {
          const o=j*(sides+1)+k, l=o-sides-1;
          idx.push(l,o,l+1, l+1,o,o+1);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3)); g.setIndex(idx); g.computeVertexNormals();
    const n=g.attributes.normal;
    for(let j=0;j<points.length;j++) {
      const a=j*(sides+1), b=a+sides;
      const v=new T.Vector3().fromBufferAttribute(n,a).add(new T.Vector3().fromBufferAttribute(n,b)).normalize();
      n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z);
    }
    return g;
  }

  function geometry({species, h, seed=87, lod='near'}) {
    if (!KINDS.includes(species) || !(Number.isFinite(h)&&h>=2&&h<=12) || !Number.isInteger(seed) ||
        !['near','mid'].includes(lod)) throw Error('Invalid garden tree options');
    const T=THREE, V=(...a)=>new T.Vector3(...a), olive=species==='olive', near=lod==='near';
    const rng=random(seed), az=rng()*TAU, side=(a,r,y)=>V(r*Math.cos(a),y,r*Math.sin(a));
    const R=h*(olive?.43:.35), H=h*(olive?.24:.29), cy=h*(olive?.727:.674);
    const trunk=h*(olive?.044:.024), lean=h*(olive?.068:.018);
    const axis=t=>side(az+1.6*t,lean*t*(1.1+.22*Math.sin(t*5)),h*t*(olive?.51:.56));
    const ts=near?[0,.055,.18,.38,.6,.8,1]:[0,.125,.47,.76,1];
    const wood=[limb(ts.map(axis),ts.map(t=>trunk*(.98-.56*t+(olive?1.28:.68)*Math.exp(-15*t))),near?12:7,az,olive?.19:.085)];
    // Stagger the scaffolds. Each ends inside one of the canopy lobes.
    const lobes=[];
    for (let j=0;j<5;j++) {
      const a=az+j*TAU/5+.48*(rng()-.5), start=axis(.53+.36*rng());
      const tip=side(a,R*(.48+.14*rng()),cy+H*((rng()-.5)*(olive?.94:.35)-.13));
      const elbow=start.clone().lerp(tip,.48); elbow.y-=.042*h;
      elbow.add(side(a+1.57,h*(rng()-.5)*.078,0));
      const fork=elbow.clone().lerp(tip,.55); fork.y+=.032*h;
      const r=trunk*(.41+.17*rng());
      wood.push(limb(near?[start,elbow,fork,tip]:[start,elbow,tip],
                     near?[r,r*.74,r*.45,r*.1]:[r,r*.65,r*.1],near?7:4,a,.085));
      if (near && olive) for(const s of [-1,1]) {
        const end=tip.clone().add(side(a+s*1.33,R*.27,H*.18));
        const mid=fork.clone().lerp(end,.6); mid.y-=h*.025;
        wood.push(limb([fork,mid,end],[r*.47,r*.24,r*.04],4,a,.06));
      }
      lobes.push({c:tip, r:R*(.34+.127*rng()), high:H*(.55+.20*rng())});
    }
    lobes.push({c:V(0,cy+H*.34,0), r:R*.54, high:H*.58});
    const pos=[], nor=[], uv=[], indices=[], colors=[], wind=[], phase=[];
    const clusters=near?60:24, n=clusters/6;
    for(let j=0;j<clusters;j++) {
      const l=lobes[j%6], a=az+j*2.39996323, z=2*((olive?Math.floor(j/6):j)+.5)/(olive?n:clusters)-1;
      const rad=Math.sqrt(1-z*z), fill=.52+.48*Math.cbrt(rng());
      const c=olive ? l.c.clone().add(side(a,l.r*rad*fill,l.high*z*fill))
                    : side(a,R*.88*rad*fill,cy+H*.9*z*fill);
      const scale=R*(near?.70:.90)*(.83+.30*rng()), phi=TAU*rng();
      const depth=clamp(Math.hypot(c.x/R,(c.y-cy)/H,c.z/R));
      const brightness=(.7+.34*depth)*(.85+.27*rng())*(.88+.12*clamp(.55+(c.y-cy)/H));
      const hue=olive?[.72,.92,.98]:[.96,.98,.84];
      for (let k=0;k<3;k++) {
        const yaw=phi+k*Math.PI/3, tilt=(k===2?.84:0)+.92*(rng()-.5), roll=TAU*rng();
        const rot=new T.Euler(tilt,yaw,roll,'YXZ'), w=scale*(.84+.27*rng());
        const base=pos.length/3, tile=Math.floor(rng()*4), mirror=rng()<.5;
        for(const [x,y] of [[0,0],[1,0],[0,1],[1,1]]) {
          const v=V((x-.5)*w,(y-.5)*w*.92,0).applyEuler(rot).add(c);
          // Leaves scatter light through the crown. Tip the shading field up
          // to avoid a black lower hemisphere while keeping side-to-side relief.
          const normal=V(v.x*.66/R,(v.y-cy)*.35/H+.92,v.z*.66/R);
          if(olive) normal.addScaledVector(v.clone().sub(l.c),.20/l.r);
          if(normal.lengthSq()<1e-10) normal.y=1;
          normal.normalize();
          pos.push(v.x,v.y,v.z); nor.push(normal.x,normal.y,normal.z);
          uv.push(((tile%2)+.015+.97*(mirror?1-x:x))*.5,((tile>>1)+.015+.97*y)*.5);
          colors.push(...hue.map(f=>f*brightness*(.89+.11*clamp((v.y-cy)/H+.55))));
          wind.push(.044*depth,.036*depth);phase.push(az+j*.17);
        }
        indices.push(base,base+1,base+2, base+2,base+1,base+3);
      }
    }
    const leaf=new T.BufferGeometry(); leaf.setIndex(indices);
    for (const [key,values,size] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',colors,3],['aWind',wind,2],['aPhase',phase,1]])
      leaf.setAttribute(key,new T.Float32BufferAttribute(values,size));
    const fruits=olive?0:(near?28:14);
    for (let j=0;j<fruits;j++) {
      const a=az+j*2.39996323, y=-.84+1.46*rng();
      const center=side(a,R*(.887+.061*rng())*Math.sqrt(1-y*y),cy+H*y);
      const g=new T.IcosahedronGeometry(.043+.013*rng(),0), p=g.attributes.position, col=[];
      // Reserve v=99 for fruit in the shared wood batch. The shader always samples
      // the map, then selects white before Three applies the vertex colour.
      const dir=V();
      for (let k=0;k<p.count;k++) {
        dir.fromBufferAttribute(p,k).normalize();
        g.attributes.normal.setXYZ(k,dir.x,dir.y,dir.z);
        g.attributes.uv.setXY(k,0,99);col.push(1.08,.246,.011);
      }
      g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.translate(center.x,center.y,center.z);wood.push(g);
    }
    const bark=mergeGeos(wood); wood.forEach(g=>g.dispose());
    // The hull and card corners can overshoot the nominal height differently
    // at each LOD. Fit the complete geometry to the original photo's height.
    leaf.computeBoundingBox();
    const sy=h/Math.max(bark.boundingBox.max.y,leaf.boundingBox.max.y);
    leaf.scale(1,sy,1);bark.scale(1,sy,1);
    const triangles=(bark.index.count+leaf.index.count)/3;
    if(triangles>(near?3000:600))throw Error('Garden triangle budget exceeded');
    return {bark,leaf,triangles,fruits,clusters};
  }

  // One material set per scene. The bark map is borrowed, the two atlases owned.
  function materials() {
    const T=THREE, owned=[], maps={};
    const dispose=()=>{ while(owned.length) owned.pop().dispose(); };
    try {
      if(!TEX.grBarkT?.map?.isTexture)throw Error('Riad library bark missing');
      const bark=new T.MeshStandardMaterial({map:TEX.grBarkT.map,roughness:.94,vertexColors:true,envMapIntensity:.07});
      owned.push(bark); bark.name='rdGRWood'; bark.userData.cast=false;
      patchStd(bark,{key:'rdGRWood3',noWet:true,afterMap:'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.0),step(50.0,vUv.y));'});
      const mats={bark};
      for (const species of KINDS) {
        const tex=alphaMipTex(atlas(PH_IMG['gr_'+species],species),.48);
        if (!tex?.isDataTexture) throw Error('Alpha mip chain unavailable');
        owned.push(tex); maps[species]=tex;
        const m=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.9,
          side:T.DoubleSide,alphaTest:.48,envMapIntensity:.07});
        owned.push(m); mats[species]=m; m.name='rdGR'+species; m.userData.cast=false;
        // A small positive LOD bias damps crawling veins on subpixel leaves.
        // Keep a single unconditional sample and the engine's alpha coverage ramp.
        patchStd(m,{key:'rdGRLeafLite',wind:'palm',a2c:true,noWet:true,
          mapFrag:'vec4 texelColor = mapTexelToLinear(texture2D(map, vUv, 1.05)); diffuseColor *= texelColor;',
          afterNormal:'normal=normalize(vNormal);'});
      }
      return {mats,maps,dispose};
    } catch(err) { dispose(); throw err; }
  }
  function add(B,assets,x,y,z,opts) {
    const t=geometry(opts), mat=new THREE.Matrix4().makeTranslation(x,y,z);
    // Fit only the pilot's wall-side trees. Preserve the base, avoid crossing
    // either garden wall and reserve 14 cm for motion and wall vegetation.
    const b=t.leaf.boundingBox;
    const sx=opts.wallX ? Math.min(1,(opts.wallX-.14-x)/b.max.x,(-opts.wallX+.14-x)/b.min.x) : 1;
    const sz=opts.backZ ? Math.min(1,(opts.backZ+.14-z)/b.min.z) : 1;
    mat.scale(new THREE.Vector3(sx,1,sz));
    try {
      B.add(t.bark,assets.mats.bark,mat); B.add(t.leaf,assets.mats[opts.species],mat);
      return {triangles:t.triangles,fruits:t.fruits,clusters:t.clusters,sx,sz};
    } finally { t.bark.dispose();t.leaf.dispose(); }
  }

  // Read the three existing square planes per tree. Fail closed on any change
  // to the v78 garden layout. No removal by broad material or name prefix.
  function placements(mesh,species) {
    const g=mesh.geometry,p=g.attributes.position, n=species==='olive'?4:10, a=[];
    if (p.count!==n*12 || g.index?.count!==n*18 || !mesh.matrixWorld.equals(new THREE.Matrix4()))
      throw Error('Unexpected garden batch '+species);
    for(let i=0;i<p.count;i+=12) {
      let x,y,z,h;
      for (let j=i;j<i+12;j+=4) {
        const X=(p.getX(j)+p.getX(j+1))*.5, Z=(p.getZ(j)+p.getZ(j+1))*.5;
        const Y=p.getY(j+2), H=p.getY(j)-Y;
        if(j===i) {x=X;y=Y;z=Z;h=H;}
        if(!Number.isFinite(X+Y+Z+H) || H<2.9 || H>6.6 ||
           Math.abs(X-x)+Math.abs(Y-y)+Math.abs(Z-z)+Math.abs(H-h)>.001 ||
           Math.abs(Math.hypot(p.getX(j)-p.getX(j+1),p.getZ(j)-p.getZ(j+1))-h)>.001)
          throw Error('Unexpected crossed planes '+species);
      }
      // Closest walkable salon boundary is z=-12.2 and |x|=3.4.
      const range=Math.hypot(Math.max(0,Math.abs(x)-3.4),z+12.2);
      if(z>-17 || range<5)throw Error('Tree too close to walkable area');
      a.push({species,x,y,z,h,wallX:10.5,backZ:-34,lod:range<9?'near':'mid',seed:1297+719*i+(species==='olive'?53:0)});
    }
    return a;
  }

  function install({features=null}={}) {
    if(LOC.id!=='riad' || typeof XR!=='undefined' && XR.on || !renderer.capabilities.isWebGL2)
      throw Error('Load in the Riad on WebGL2 before XR');
    if (scene.getObjectByName('rdGardenPilot')) throw Error('Pilot already installed');
    const root=scene, originals=KINDS.map(s=>{
      const m=s==='olive'?MATS.grOliveC:MATS.grOrangeC;
      const matches=root.children.filter(o=>o.isMesh && o.name==='grGarden:'+m.name && o.material===m);
      if(matches.length!==1 || !matches[0].visible)throw Error('Missing visible garden batch '+s);
      matches[0].updateWorldMatrix(true,false);return matches[0];
    });
    const trees=originals.flatMap((m,i)=>placements(m,KINDS[i]));
    const B=new Builder(), group=new THREE.Group(), assets=materials();
    group.name='rdGardenPilot';group.visible=false;
    let live=true, feature;
    function set(on) {
      if(!live)return;
      group.visible=!!on; for(const m of originals)m.visible=!on;
    }
    function dispose() {
      if(!live)return;
      set(false);live=false;
      const i=features && features.indexOf(feature);
      if(features && i>=0)features.splice(i,1);
      root.remove(group);group.children.forEach(o=>o.geometry.dispose());assets.dispose();
    }
    try {
      for(const p of trees)Object.assign(p,add(B,assets,p.x,p.y,p.z,p));
      // Same static batching path as Builder, without changing the production STATS counter.
      let bytes=0;
      for(const [mat,bk] of B.b) {
        const g=mergeGeos(bk.list);bk.list.forEach(x=>x.dispose());
        const mesh=new THREE.Mesh(g,mat);
        mesh.name='rdGarden:'+mat.name;mesh.receiveShadow=true;mesh.castShadow=false;
        mesh.userData.noEnv=true;group.add(mesh);
        bytes+=g.index.array.byteLength+Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0);
      }
      root.add(group);
      feature={id:'rdGarden',label:'Original trees',available:()=>live&&group.visible&&scene===root,
        off(){const prev=group.visible;set(false);return ()=>set(prev);},on(){set(true);}};
      if(features)features.push(feature);
      const textureBytes=Object.values(assets.maps).reduce((n,t)=>n+t.mipmaps.reduce((s,m)=>s+m.data.byteLength,0),0);
      return {set,dispose,group,info:{trees,bytes,textureBytes,batches:group.children.length,
        originalTriangles:originals.reduce((s,m)=>s+m.geometry.index.count/3,0),
        triangles:trees.reduce((s,t)=>s+t.triangles,0)}};
    } catch(err) {dispose();throw err;}
  }
  return {geometry,atlas,materials,add,placements,install};
})();
if(typeof module!=='undefined')module.exports=RDGarden;
