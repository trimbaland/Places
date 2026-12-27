// 263 • Göreme. The nearest buildings, the cones, the opposing slopes and the
// mesa at the back have different parallax. No sky photograph follows the camera.
function gvValley() {
  const R=mulberry32(35017);
  GV.valleyU={uDusk:{value:0},uNight:{value:0},uWarm:{value:0},uMist:{value:1}};
  const U=Object.assign({uErosion:{value:TEX.gv_limeS.map}},SHU,GV.valleyU);
  // One diffuse pass with vertex sky fill, earth pigments, pockets of warm light
  // and aerial perspective. Interior window colours encode which lights switch first.
  const rock=new THREE.ShaderMaterial({name:'gvBasin',vertexColors:true,uniforms:U,
    vertexShader:`
    uniform vec3 uSunDir;
    uniform float uDusk,uNight,uWarm,uMist;
    varying vec3 vColour; varying vec2 vRock;
    #ifdef GV_MASONRY
    varying float vWall;
    #endif
    void main(){
      vec3 p=(modelMatrix*vec4(position,1.)).xyz, n=normal;
      float away=length(p.xz);
      float l=max(dot(n,uSunDir),0.);
      float hemi=.39+.46*max(n.y,0.)+.19*max(0.,dot(n,vec3(-.84,.22,.46)));
      // Cylindrical gulleys carry sediment horizontally across the tuff. Faces
      // turned away from the rising sun are cooler than the ridge line.
      #ifdef GV_MASONRY
      // True metric face projection; local facade direction from its normal,
      // not a sheared texture averaged over the whole settlement.
      vWall=1.-abs(n.y);
      vRock=abs(n.y)>.5?p.xz:vec2(dot(p.xz,normalize(vec2(n.z,-n.x))),p.y);
      #else
      vRock=vec2(p.x*.101+p.z*.083,p.y*.115+p.z*.031);
      #endif
      float rim=pow(1.-abs(dot(n,normalize(cameraPosition-p))),3.);
      vec3 fill=mix(vec3(.64,.74,.87),vec3(.39,.32,.41),uDusk);
      fill=mix(fill,vec3(.072,.099,.192),uNight);
      vec3 sun=mix(vec3(1.09,1.,.88),vec3(1.05,.48,.21),uWarm);
      vec3 c=color*(hemi*fill+sun*(l+.04*rim)*(1.-uDusk));
      c+=color*vec3(.62,.24,.14)*uWarm*(.07+.35*rim);
      float sunward=clamp(dot(normalize(p.xz),normalize(uSunDir.xz)),0.,1.);
      vec3 fog=mix(vec3(.6,.722,.88),vec3(.94,.59,.43),uWarm*sunward);
      fog=mix(fog,vec3(.48,.314,.4),uDusk);
      fog=mix(fog,vec3(.019,.032,.069),uNight);
      float depth=1.-exp(-away*.00111*uMist);
      float lampDistance=fract(p.x*.082+p.z*.021);
      float lamp=pow(max(0.,1.-abs(lampDistance-.5)*2.),5.)*max(0.,.92-abs(p.y+.9)*.082);
      c+=uNight*vec3(.247,.093,.027)*lamp;
      vColour=mix(c,fog,depth*.84);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,fragmentShader:`varying vec3 vColour; varying vec2 vRock;
    uniform sampler2D uErosion;
    #ifdef GV_MASONRY
    varying float vWall;
    #endif
    void main(){
      #ifdef GV_MASONRY
      vec3 grain=texture2D(uErosion,vRock*.68).rgb;
      float textureK=clamp(dot(grain,vec3(.32,.44,.24)),0.,1.);
      // Stagger broad local stone courses with a derivative-filtered recess:
      // no extra map fetches or fine far-distance pattern.
      vec2 grid=vRock/vec2(.91,.48);
      grid.x+=.5*mod(floor(grid.y),2.);
      vec2 d=min(fract(grid),1.-fract(grid)), aa=max(fwidth(grid),vec2(.012));
      float joint=1.-min(smoothstep(.018-aa.x,.025+aa.x,d.x),smoothstep(.018-aa.y,.025+aa.y,d.y));
      // The broad mineral variation remains legible from the terrace; the
      // staggered courses disappear with distance rather than becoming stripes.
      float mottling=(textureK-.5)*.72;
      float relief=.23*joint*vWall*(1.-smoothstep(.08,.38,aa.y));
      gl_FragColor=vec4(vColour*(.91+mottling-relief),1.);
      #else
      vec3 grain=texture2D(uErosion,vRock).rgb;
      float textureK=clamp(dot(grain,vec3(.32,.44,.24)),0.,1.);
      gl_FragColor=vec4(vColour*(.66+.50*textureK),1.);
      #endif
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }`});
  const masonry=new THREE.ShaderMaterial({name:'gvMasonry',vertexColors:true,uniforms:U,
    defines:{GV_MASONRY:1},extensions:{derivatives:true},vertexShader:rock.vertexShader,fragmentShader:rock.fragmentShader});
  const lights=new THREE.ShaderMaterial({name:'gvVillageLights',vertexColors:true,uniforms:U,
    vertexShader:`varying vec3 vC;uniform float uDusk;uniform float uNight;
      void main(){
        float time=smoothstep(color.x*.69,color.x*.69+.29,uDusk);
        float b=time*(1.-uNight*color.z*.78);
        vC=mix(vec3(.048,.033,.031)*(1.-uDusk*.94),vec3(1.,.31+.25*color.y,.12+.12*color.y)*(.63+color.y*.78),b);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec3 vC; void main(){
      gl_FragColor=vec4(vC,1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }`});
  for(const m of [rock,masonry,lights])m.userData.cast=m.userData.receive=false;
  // Separate landscape sectors: a bedroom eye must not submit the whole town
  // behind its walls. Keep terrain in its own batch and group the discrete
  // buildings, spires and trees into eight narrow, frustum-culled sectors.
  const terrain=new Builder(), sectors=Array.from({length:8},()=>new Builder());
  let B=terrain;
  function sector(x,z){
    return sectors[Math.floor((Math.atan2(x,-z)+PI+PI/8)/TAU*8)%8];
  }
  function add(g,x,y,z,c,rot,material) {
    return B.add(g,material||rock,mtx(x,y,z,0,rot||0),c?{color:typeof c==='number'?col(c):c}:undefined);
  }
  // Sample an irregular stepped valley. The road follows its level inner ring.
  const ground=(x,z)=>{
    const d=Math.hypot(x,z);
    const gap=sstep(.43,.11,Math.abs(x/d-.135))*sstep(.22,.74,-z/d);
    const basin=-14.4-5.8*sstep(19,95,d)+sstep(26,230,d)*(15*Math.sin(.024*x-.007*z)+9*Math.sin(x*.049+.036*z))
      +sstep(155,480,d)*(28+13*Math.cos(x*.023+z*.029)+15*Math.sin(x*.043-z*.021))
      +sstep(440,810,d)*(31+26*Math.cos(x*.008)+17*Math.cos(z*.035-.016*x))
      +sstep(1050,1570,d)*(65+31*Math.sin(x*.006+z*.003))
      -sstep(69,240,d)*(9+.057*d)*(.38+gap*.96)
      +Math.max(0,z-8)*.48*sstep(35,12,d);
    // The old outer ring sometimes fell below the valley floor, exposing a
    // straight blue sky edge behind the hills. Blend into continuous distant
    // plateaux, with broad ridges rather than undersampled high-frequency hills.
    const a=Math.atan2(x,-z), high=88+30*Math.sin(3*a+.9)+19*Math.cos(5*a-.2)+9*Math.sin(8*a+1.4)
      +22*Math.sin(d*.0032+2*a)*sstep(650,1200,d)+.022*Math.max(0,d-900);
    // Leave the opening towards first light low, rather than building a wall
    // across the sunrise. Even there the far rim stays above eye level.
    const far=lerp(high,14+12*Math.cos(3*a)+.005*Math.max(0,d-900),sstep(.62,.10,Math.abs(a-.135)));
    return lerp(basin,far,sstep(640,1250,d));
  };
  const n=196,K=41,g=new THREE.BufferGeometry(),verts=[],idx=[],colours=[];
  for(let j=0;j<K;j++)for(let i=0;i<n;i++){
    const d=4*Math.pow(560,j/(K-1)),a=i*TAU/n,x=Math.sin(a)*d,z=-Math.cos(a)*d;
    const h=ground(x,z)+sstep(25,130,d)*R()*3.1*(1-.8*sstep(350,1100,d));
    verts.push(x,h,z);
    const k=R(),c=col(k<.18?0x8e8360:k<.49?0xc19478:0xc9a983);
    colours.push(c.r,c.g,c.b);
    if(j){const b=j*n+i,e=j*n+(i+1)%n; idx.push(b-n,e,b,e,b-n,e-n);}
  }
  g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));g.setIndex(idx);g.computeVertexNormals();add(g,0,0,0);
  // Rilled tuff chimneys. A soft skirt, waisted neck and tilted dark cap keep
  // each silhouette different. Rings share vertices so the light wraps the flutes.
  function spire(x,z,r,h,cap,near){
    B=sector(x,z);
    const y=ground(x,z)-1.9, count=near?22:9, geo=new THREE.BufferGeometry(),p=[],ix=[],cs=[];
    const seed=TAU*R(),lean=(R()-.5)*.68,tint=R(),thin=.79+R()*.31;
    const rings=cap?[[0,1.31],[.22,.83],[.44,.54],[.62,.307],[.72,.229],[.751,.264],[.819,.255],[.877,.224],[.96,.092],[1,.001]]:
      [[0,1.37],[.25,.81],[.53,.52],[.64,.388],[.78,.262],[.92,.141],[1,.002]];
    const base=col(tint<.3?0xcd9775:tint<.54?0xf0cb98:0xdeae8a);
    for(let j=0;j<rings.length;j++){
      const [v,s]=rings[j];
      // Each chimney has a different erosion profile: some are broad shoulders,
      // some needle-like, and others have asymmetric capstone overhangs.
      const shoulder=Math.sin(PI*v)*(Math.sin(seed)*.20+Math.cos(seed*2.7)*.09);
      const waist=1+shoulder-(cap?.09:0)*Math.sin(PI*v*2);
      for(let i=0;i<count;i++){
        const a=i/count*TAU, flutes=.12*Math.sin(a*4+seed+v)+.09*Math.sin(a*7-seed)+.06*Math.sin(a*2+seed);
        const ir=waist+flutes*(1-v*.43)+(R()-.5)*.048;
        p.push(r*(Math.sin(a)*s*ir+v*lean+v*v*.14*Math.cos(seed)),h*(v+s*.078*Math.sin(a*2+seed)),r*(Math.cos(a)*ir*s*thin+.09*v+v*v*.16*Math.sin(seed)));
        const sediment=.94+.065*Math.sin(v*24+seed)+.035*Math.sin(v*51+seed);
        const f=(.66+v*.4+flutes*1.2)*sediment*(cap&&j>=5?.69:1)*(1+R()*.12);
        cs.push(base.r*f,base.g*f,base.b*f);
        if(j){const b=j*count+i,e=j*count+(i+1)%count;ix.push(b-count,e-count,b,e-count,e,b);}
      }
    }
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));geo.setIndex(ix);geo.computeVertexNormals();
    add(geo,x,y,z);
  }
  // The gaps between these pinnacles frame the rising sun and the low balloon.
  for(const [x,z,r,h,cap] of [[-21,-34,8.7,23,1],[-15,-44,7,18,0],[22,-48,8.6,20,0],[31,-55,8,25,1],
    [13,-24,5.6,15,1],[-32,-11,11,30,0],[-13,2,7,24,1],[14,6,8,26,0],[-8,16,12,32,0],[5,18,12,35,0],
    [-67,-118,23,42,1],[-37,-124,15,28,1],[-16,-123,15,28,0],[61,-84,15,32,1]]) spire(x,z,r,h,cap,true);
  for(let i=0;i<145;i++){
    const a=TAU*R(),d=92+R()*359,r=(6+R()*15)*(.78+d/750);
    const x=Math.sin(a)*d,z=-Math.cos(a)*d;
    if(z<0&&Math.abs(x/d-.13)<.216)continue;
    spire(x,z,r,r*(1.34+.87*R()),R()>.49,false);
  }
  // Eaves, roof terraces, lit attic rooms and chimneys. Keep the foreground
  // elevations in 3-D and cut the distant blocks back to just their rooflines.
  const palette=[0xe9d2b1,0xd5b994,0xb99273,0xe8cda7,0xbfa88b,0xc49b83];
  // Reusable low-triangle openings: real rounded heads in the foreground;
  // distant windows stay as quads. No extra material or draw batch.
  const archWindow=(()=>{const q=new THREE.Shape(); q.moveTo(-.5,-.5);q.lineTo(.5,-.5);
    for(let i=0;i<=8;i++){const a=i*PI/8;q.lineTo(.5*Math.cos(a),.12+.38*Math.sin(a));}q.lineTo(-.5,-.5);return new THREE.ShapeGeometry(q);})();
  function house(x,z,w,d,h,theta,near) {
    B=sector(x,z);
    const y=ground(x,z)+h, co=Math.cos(theta),si=Math.sin(theta);
    function block(dx,dy,dz,sx,sy,sz,c,m){
      add(boxG(sx,sy,sz),x+dx*co+dz*si,y+dy,z-dx*si+dz*co,c,theta,m||(near?masonry:rock));
    }
    const C=palette[Math.floor(R()*palette.length)], variant=Math.abs(Math.floor(x*19+z*13))%5;
    block(0,-h/2-1.42,0,w,h+2.84,d,C);
    const roofTone=R()<.37?0xa77b60:variant===2?0xb7a58d:variant===4?0xc2a180:0xd9bf9f;
    block(0,.162,0,w+.36,.317,d+.36,roofTone);
    const attic=variant===1?.71:variant===2?1.12:variant===4?.53:1,
      aw=variant===1?.32:variant===2?.51:.44, ad=variant===4?.39:.546;
    // Keep the old seeded building footprints and vary the small attic
    // masses instead of giving every terrace an identical rooftop box.
    if(near||R()<.32)block(w*.17,near?.32+.77*attic:1.04,-d*.143,w*(near?aw:.44),1.54*(near?attic:1),d*(near?ad:.546),0xdcb992);
    if(near){
      block(w*.17,.40+1.54*attic,-d*.143,w*(aw+.047),.167,d*(ad+.047),0xd29f79);
      block(-.37*w,1.12,-.15*d,.49,1.68,.46,0xb98566);
      block(-.37*w,1.984,-.15*d,.64,.155,.61,0xf7dfaf);
      block(0,.621,d/2-.133,w,.62,.22,C);
      // Nearby roof terraces have raised coping and side parapets. Vary their
      // detail by site position rather than perturbing the seeded village.
      block(0,.98,d/2-.133,w+.07,.105,.28,0xf1d1ac);
      if(variant%3!==0){
        block(-w/2+.12,.63,0,.24,.63,d-.39,C);
        block(-w/2+.12,.99,0,.3,.1,d-.39,0xeccbab);
      }
      if(variant%3===2){
        block(.33*w,.59,-d/2+.13,w*.29,.55,.24,C);
        block(.33*w,.92,-d/2+.13,w*.3,.1,.29,0xe4c39c);
      }
      if(variant===3) block(-.19*w,.94,.18*d,w*.34,1.22,d*.39,0xc3a58a);
      if(variant===4) block(.35*w,.61,.18*d,w*.16,.58,d*.42,0xd7b89a);
      // A few of the terraces directly below the hotel are occupied, rather
      // than all showing bare roofs. Open cedar shade frames on the visitor
      // side, low benches and folded linen awnings; no new light or texture.
      if(Math.hypot(x,z)<29 && (variant===0||variant===1)){
        const px=-w*.22,pz=d*.20,sx=w*.32,sz=d*.29;
        for(const a of [-1,1])for(const b of [-1,1])
          block(px+a*sx*.5,1.25,pz+b*sz*.5,.12,1.86,.12,0x76513a,rock);
        for(const b of [-1,1])block(px,2.18,pz+b*sz*.5,sx+.23,.16,.15,0x805a42,rock);
        for(let l=0;l<5;l++)block(px+(l-2)*sx*.25,2.28,pz,.085,.12,sz+.24,0x805a42,rock);
        if(variant===1)block(px+.09,2.39,pz,sx*.77,.075,sz+.21,0xc0ad8e,rock);
        block(px,.58,pz-.26*sz,sx*.79,.42,.49,0xb38b65);
        block(px,.83,pz-.26*sz,sx*.81,.095,.53,0xab724f,rock);
      }
    }
    const rows=near?Math.max(1,Math.floor(h/3)):2,cols=near?Math.max(2,Math.floor(w/2.5)):3;
    for(let k=0;k<rows;k++)for(let i=0;i<cols;i++){
      const px=((i+.5)/cols-.5)*w+Math.sin(variant+i*2.3)*.10,py=-1.482-3*k+(variant===2?.22:0);
      const ww=.72+.105*((variant+i+2*k)%4), hh=1.16+.13*((variant+k)%3);
      const c=new THREE.Color(R(),R(),R());
      if(!near && (variant+i+k)%5===0)continue;
      if(near&&Math.hypot(x,z)<44)block(px,py,d/2+.011,ww+.24,hh+.36,.097,0x8c6b53,rock);
      const a=mtx(x+px*co+(d/2+.077)*si,y+py,z-px*si+(d/2+.077)*co,0,theta);
      const opening=near&&(variant+i+k)%3===0?archWindow.clone().scale(ww,hh,1):planeM(ww,hh);
      B.add(opening,lights,a,{color:c});
      if(near&&Math.hypot(x,z)<44){block(px,py,d/2+.095,.065,hh,.038,0x604735,rock);block(px,py-hh*.5-.11,d/2+.124,ww+.34,.109,.211,0xe6b582);}
    }
  }
  for(const [x,z,w,d,h,a] of [[-4,-15.91,8.3,6.54,8.1,.16],[4.5,-17.5,7.53,7.76,7.06,-.14],
    [11.4,-9.6,5.96,6.8,11,-.93],[-13,-7,7,6,9,1.2],[-9,-25,7,6,9,-.167],[6,-26,8,7.36,9.3,.24]]) house(x,z,w,d,h,a,true);
  for(let i=0;i<502;i++){
    const a=(R()-.5)*4.84,d=29+Math.pow(R(),1.37)*285;
    const x=d*Math.sin(a),z=-d*Math.cos(a);
    house(x,z,5+R()*7,4.8+R()*6,5+R()*7.81,-a+R()*.76-.38,d<65);
  }
  // The two minarets give scale to the layers of dwellings.
  for(const [x,z,k] of [[-13,-67,1],[55,-112,1.09]]){
    B=sector(x,z);
    const y=ground(x,z);
    for(const [a,b,h,dy,c] of [[1.08,1.51,13,6.45,0xdcaf82],[.64,.82,8.21,17,0xf5cda9],[1.535,.82,1,13.3,0xe4c090],[1.516,1.52,.66,14.04,0xc99965],[.07,.82,5.4,23.74,0x605660],[.119,.12,.934,26.9,0xc39653]])
      add(cylG(a*k,b*k,h*k,12),x,y+dy*k,z,c);
    const g=new THREE.SphereGeometry(3.1,14,9,0,TAU,0,PI/2);add(g,x+4,y+10.7,z,0x637576);
    house(x+4,z,8.12,8,9.5,0,false);
  }
  // Olive trees and cypresses on separate terraces. No cards in walking range.
  for(let i=0;i<115;i++){
    const a=(R()-.5)*5.35,d=17+R()*127,x=Math.sin(a)*d,z=-Math.cos(a)*d;
    B=sector(x,z);
    const slim=R()<.5,h=(slim?10:5.7)+R()*4.72;
    B.add(planeUV(h*(slim?.31:1.074),h,[0,0,1,1]),MATS[slim?'gvcypress':'gvolive'],mtx(x,ground(x,z)+h*.46,z,0,-a));
  }
  // A path through the lanes and a line of low lamps beneath the balcony.
  B=terrain;
  add(boxG(29,.185,4.1),-.08,-14.29,-9.35,0xa49079);
  for(let i=-3;i<=3;i++){
    const x=i*3.1;
    add(cylG(.048,.077,2.38,7),x,-13,-10.9,0x4d3a31);
    add(cylG(.179,.117,.37,6),x,-11.65,-10.9,new THREE.Color(.15,.83,0),0,lights);
  }
  for(const [i,b] of [terrain,...sectors].entries())
    for(const m of b.build(scene,'gvValley'+i))m.userData.bakeMe=false;
}

// In metres relative to the basket floor, from one metre above the burners
// to the circular crown. A double seam divides the coloured gores. We build
// the nearest flight and the more distant fleet separately, with the same profile.
function gvEnvelope(close){
  const n=close?96:18,full=[[1.99,3.83],[2.25,4.92],[3.32,6.69],[5.16,8.94],[7.38,11.86],
    [9.07,14.4],[10.23,17.13],[10.74,19.7],[10.56,22.17],[9.89,24.15],[8.49,26.12],[6.71,27.65],[4.12,28.71],[2.1,29.03],[.002,29.05]];
  const profile=close?full:[0,2,4,6,7,9,11,12,14].map(i=>full[i]);
  const p=[],uv=[],ix=[];
  for(let j=0;j<profile.length;j++){
    const [r,h]=profile[j];
    for(let i=0;i<=n;i++){
      const a=i*TAU/n,w=r*(1-(close?.012:.006)*Math.cos(24*a));
      p.push(w*Math.sin(a),h,w*Math.cos(a));uv.push(i/n,(h-3.83)/25.22);
      if(i<n&&j>0){const k=j*(n+1)+i;ix.push(k-n-1,k-n,k,k-n,k+1,k);}
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(ix);g.computeVertexNormals();
  // Smooth the parametric seam on the back of each envelope.
  const A=g.attributes.normal;
  for(let i=0;i<A.count;i+=n+1){
    const t=new THREE.Vector3().fromBufferAttribute(A,i).add(new THREE.Vector3().fromBufferAttribute(A,i+n)).normalize();
    A.setXYZ(i,t.x,t.y,t.z);A.setXYZ(i+n,t.x,t.y,t.z);
  }
  return g;
}
function gvBalloonBatch(flights,close){
  const g=gvEnvelope(close);
  // Phase and position are updated once per frame for each balloon. All far balloons
  // share one indexed draw. The burner, basket and envelope share this transform.
  const colours=[[0xc43120,0xffd669,0xffeed3],[0x176c83,0xd95634,0xffe6bd],
    [0x335178,0xc4323e,0xffeee0],[0xd98b30,0x762140,0xfadca4],[0xa93636,0x462e55,0xf7a337],
    [0x246e65,0xe1a33f,0xf5ecd1],[0xad3429,0xc24423,0xffe1ad],[0x375681,0x7787aa,0xf1dfd1]];
  const attrs={},n=flights.length;
  for(const [k,m] of [['aLift',4],['aBurn',3],['aRed',3],['aGold',3],['aIvory',3]]){
    attrs[k]=new THREE.InstancedBufferAttribute(new Float32Array(m*n),m);
  }
  flights.forEach((f,i)=>{
    const C=colours[f.colour];
    for(const [j,key] of ['aRed','aGold','aIvory'].entries()) attrs[key].setXYZ(i,...col(C[j]).toArray());
    f.attr=attrs;f.index=i;
  });
  const shader=`
    attribute vec4 aLift;
    attribute vec3 aBurn,aRed,aGold,aIvory;
    uniform vec3 uSunDir;
    uniform float uNight,uDusk,uWarm;
    varying vec3 vRed,vGold,vIvory,vSky;
    varying vec2 vUV;
    varying vec4 vState;
    void main(){
      float a=aBurn.z, sn=sin(a),cs=cos(a);
      mat3 rot=mat3(cs,0.,-sn, 0.,1.,0., sn,0.,cs);
      vec3 p=aLift.xyz+rot*position*aLift.w, norm=rot*normal;
      float sun=max(dot(norm,uSunDir),0.);
      float through=max(dot(-norm,uSunDir),0.);
      float shade=.42+.42*sun+.17*norm.y+.23*through;
      vec3 lit=vec3(shade)*mix(vec3(1.,.98,.93),vec3(1.24,.91,.72),uWarm)*(1.-.53*uDusk);
      vRed=aRed*lit; vGold=aGold*lit; vIvory=aIvory*lit;
      vSky=mix(vec3(.64,.707,.84),vec3(.964,.54,.42),uWarm)*(1.-uDusk*.42);
      vUV=uv;
      vState=vec4(aBurn.x,aBurn.y,length(p-cameraPosition)*.00044,shade);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`;
  function mesh(geo,fragment,name){
    const inst=new THREE.InstancedBufferGeometry();
    inst.index=geo.index;
    for(const k of Object.keys(geo.attributes))inst.setAttribute(k,geo.attributes[k]);
    for(const k of Object.keys(attrs))inst.setAttribute(k,attrs[k]);
    inst.instanceCount=n;
    const m=new THREE.ShaderMaterial({name,uniforms:Object.assign({},SHU,GV.valleyU),vertexShader:shader,
      fragmentShader:`
      varying vec3 vRed,vGold,vIvory,vSky; varying vec2 vUV; varying vec4 vState;
      void main(){
        `+fragment+`
        c=mix(c,vSky,min(.58,vState.z));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`});
    const o=new THREE.Mesh(inst,m);o.frustumCulled=false;o.name=name;o.userData.bakeMe=false;scene.add(o);GV.envelopes.push(o);
  }
  mesh(g,`
      float x=vUV.x*24., y=vUV.y, pattern=vState.y;
      float width=max(fwidth(x),.019);
      float seam=1.-smoothstep(.016,.016+width,min(fract(x),1.-fract(x)));
      float v=.5+.5*cos(3.14159265*(x-.5));
      float u=.5+.5*cos(1.57079633*(x-1.));
      vec3 c=mix(vRed,vIvory,smoothstep(.43,.58,u));
      if(pattern<.5){
        float dy=max(fwidth(y),.001);
        float band=smoothstep(.49-dy,.49+dy,y)-smoothstep(.68-dy,.68+dy,y);
        c=mix(c,mix(vGold,vRed,step(.55,v)),band);
        if(y<.19||y>.944)c=vGold;
      }else if(pattern<1.5){
        c=mix(vRed,vGold,smoothstep(.0,.053,sin(1.57079633*x+7.*y)));
        if(y<.14||y>.87)c=vIvory;
      }else if(pattern<2.5){
        float z=abs(fract(x*.25)-.5)*2.+abs(y-.55)*4.71;
        c=mix(vGold,vRed,step(.88,z));
        if(z<.49)c=vIvory;
        if(y<.19||y>.915)c=vIvory;
      }else{
        float dy=max(fwidth(y),.001);
        float ring=smoothstep(.19-dy,.19+dy,y)-smoothstep(.225-dy,.225+dy,y)+smoothstep(.73-dy,.73+dy,y)-smoothstep(.8-dy,.8+dy,y);
        c=mix(vRed,vGold,ring); if(abs(y-.46)<.18)c=mix(vRed,vIvory,step(.5,v));
      }
      float sewing=1.-smoothstep(.007,.007+fwidth(y*15.),abs(fract(y*15.)-.5));
      c*=1.-(.17*seam+.088*sewing)*(1.-smoothstep(.15,.83,width));
      float flame=vState.x*exp(-9.8*y*y);
      c+=flame*(vec3(.347,.079,.014)+c*.26);
      if(y<.035)c*=.48;
    `,'gvBalloon');
  mesh(boxG(3.37,1.56,2.38).translate(0,.8,0),`
      vec3 c=vec3(.145,.067,.033)*vState.w;
      c*=1.-.21*sin(45.*vUV.y);
      c+=vState.x*vec3(.097,.024,.002);
    `,'gvBasket');
  if(close){
    const bars=[];
    for(const a of [-1,1])for(const b of [-1,1]){
      const x=a*1.51,z=b*.995;
      const strut=cylG(.065,.065,2.58,6);
      strut.translate(x,2.71,z);bars.push(strut);
      const rope=cylG(.041,.045,2.55,5);rope.rotateZ(-a*.59);rope.translate(x+a*.722,4.895,z);bars.push(rope);
    }
    bars.push(boxG(3.55,.14,2.56).translate(0,1.527,0),boxG(2.84,.25,1.79).translate(0,3.347,0));
    mesh(mergeGeos(bars),`vec3 c=vec3(.063,.044,.035)+vState.x*vec3(.34,.094,.015);`,'gvRigging');
    mesh(cylG(.597,.151,1.76,9).translate(0,4.09,0),`vec3 c=mix(vec3(.044,.014,.009),vec3(4.,1.62,.21),vState.x);`,'gvBurner');
  }else{
    // One instanced draw for the cables between all the distant baskets and skirts.
    const stays=[-1,1].map(side=>boxG(.16,2.52,.16).translate(side*1.22,2.71,0));
    mesh(mergeGeos(stays),`vec3 c=vec3(.061,.039,.028);`,'gvStays');
  }
}
function gvFleet(){
  const R=mulberry32(3054);
  GV.envelopes=[];
  const front={x:-22.3,y:18.3,z:-123,r:1.04,colour:0,style:0,phase:.67,rate:1.07,near:true};
  const fleet=[];
  function make(x,y,z,r,i,start){
    fleet.push({x,y,z,r,colour:i%8,style:i%4,phase:R()*12,rate:.76+R()*.48,start});
  }
  make(52,30,-184,1.17,1,5.64);
  make(-80,26,-192,1.02,7,5.61);
  make(-2,44,-244,.98,2,5.72);
  make(89,15,-148,.93,6,5.75);
  make(-3,68,-204,.9,5,5.69);
  make(-123,18,-132,1.1,4,5.63);
  // Distribute flights in angular space so balloons at different distances can
  // pass behind each other but there is still air between the silhouettes at dawn.
  for(let i=0;i<64;i++){
    const a=TAU*fract(.618033989*i+.025),angle=i<46?(a-PI)*.545:a;
    const d=234+R()*645, v=R(), lift=(.083+v*v*.391)*d;
    if(i<46&&Math.abs(angle-.135)<.081&&lift/d<.24)continue;
    make(Math.sin(angle)*d,lift,-Math.cos(angle)*d,.73+R()*.48,i+1,5.49+R()*.598);
  }
  GV.flight=[front,...fleet];gvBalloonBatch([front],true);gvBalloonBatch(fleet,false);
  gvFly();
}
function gvFly(){
  const h=ENV.hour, t=SCENV.QA?0:ENV.time;
  const flying=h>5.47&&h<7.64&&ENV.weather!=='rain'&&ENV.weather!=='snow'&&ENV.weather!=='shower';
  // During warmup also compile the fleet if opened through a saved night view.
  for(const m of GV.envelopes)m.visible=flying||!GV.ready;
  if(!flying){GV.burn=null;return;}
  const phase=h-6.075;
  for(const f of GV.flight){
    const i=f.index, a=f.attr, close=f.near;
    const x=f.x+phase*(close?129:177*f.rate)+Math.sin(.041*t+f.phase)*1.59;
    const shift=close?phase*754:phase*67*f.rate;
    const z=f.z+shift+Math.sin(.023*t+f.phase)*1.89;
    const baseline=close?f.y+9.58*sstep(6.055,6.201,h):f.y+phase*12*f.rate;
    const lift=sstep(close?5.57:f.start,(close?5.57:f.start)+(close?.39:.303),h);
    const y=lerp(-38,baseline,lift)+Math.sin(t*.043+f.phase)*1.29-450*sstep(7.05,7.61,h);
    // Keep burner activity independent of the clock. Holding a favourite light
    // freezes the flight path but leaves the fabric, flames and breeze alive.
    const u=fract(t/(11.65+f.phase*.27)+f.phase*.139);
    const on=sstep(.009,.051,u)*(1-sstep(.105,.18,u));
    a.aLift.setXYZW(i,x,y,z,f.r);a.aBurn.setXYZ(i,on,f.style,f.phase+.14*Math.sin(t*.016+f.phase));
    if(i===0){a.aLift.needsUpdate=true;a.aBurn.needsUpdate=true;}
    if(close)GV.burn={x,y:y+3.7,z,on:on*sstep(-1,5,y)};
  }
}
