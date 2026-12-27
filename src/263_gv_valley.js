// 263 • Göreme. The nearest buildings, the eroded ridges, the opposing slopes and the
// mesa at the back have different parallax. No sky photograph follows the camera.
function gvValley() {
  const R=mulberry32(35017);
  GV.valleyU={uDusk:{value:0},uNight:{value:0},uWarm:{value:0},uMist:{value:1}};
  const U=Object.assign({uErosion:{value:TEX.gv_limeS.map}},SHU,GV.valleyU);
  // One diffuse pass with vertex sky fill, earth pigments, pockets of warm light
  // and aerial perspective. Interior window colours encode which lights switch first.
  const rock=new THREE.ShaderMaterial({name:'gvTown',vertexColors:true,uniforms:U,
    vertexShader:`
    uniform vec3 uSunDir;
    uniform float uDusk,uNight,uWarm,uMist;
    varying vec3 vColour; varying vec2 vRock;
    #ifdef GV_MASONRY
    varying float vWall;
    #endif
    #ifdef GV_TUFF
    varying vec3 vP,vN; varying float vFar;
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
      vRock=uv;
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
      float lamp=pow(max(0.,1.-abs(lampDistance-.5)*2.),5.)*max(0.,.92-abs(p.y+13.5)*.095);
      c+=uNight*vec3(.247,.093,.027)*lamp;
      vColour=mix(c,fog,depth*.84);
      #ifdef GV_TUFF
      vP=p; vN=n; vFar=depth*.84;
      #endif
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,fragmentShader:`varying vec3 vColour; varying vec2 vRock;
    uniform sampler2D uErosion;
    #ifdef GV_MASONRY
    varying float vWall;
    #endif
    #ifdef GV_TUFF
    // R8: layered tuff. Ash beds (cream, rose, rust) run level through every ridge, bent a little; rain
    // streaks run down the steep faces; carved pigeon lofts and rooms open in clusters on the cliffs;
    // spring grass lies on the level ground. Two reads of the one limestone photo.
    varying vec3 vP,vN; varying float vFar; uniform float uDusk,uNight;
    float gvH(vec2 q){ q=fract(q*vec2(.1031,.11369)); q+=dot(q,q.yx+33.33); return fract((q.x+q.y)*q.x*7.31); }
    #endif
    void main(){
      #ifdef GV_TUFF
      const vec3 L=vec3(.32,.44,.24);
      float up=normalize(vN).y, steep=1.-smoothstep(.62,.90,up), near=1.-vFar;
      float grain=dot(texture2D(uErosion,vRock*.48).rgb,L), streak=dot(texture2D(uErosion,vec2(vRock.x*.55,vP.y*.03)).rgb,L);
      vec2 m=vec2(vRock.x/.40,vP.y); float aw=max(fwidth(m.x),fwidth(m.y)), fy=fwidth(vP.y)*2.63;
      vec3 c=vColour, k=vec3(1.);
      // Plain arithmetic behind the tests (no fetch, no derivative), so each pixel pays only for what it is.
      if(steep<1.){
        k=vec3(.90+.30*(grain-.5));
        if(up>.80&&near>.50){
          float patchy=sin(vP.x*.093+1.7*sin(vP.z*.061))+sin(vP.z*.118-vP.x*.037)+2.2*(grain-.5);
          k*=mix(vec3(1.),vec3(.66,.80,.47),smoothstep(.05,1.25,patchy)*smoothstep(.80,.95,up)*.85*smoothstep(.50,.86,near));
        }
      }
      if(steep>0.){
        float w=vP.y+1.7*sin(vP.x*.052+vP.z*.031)+.6*sin(vP.z*.121+vP.x*.087)+(grain-.5)*1.3;
        float s1=sin(w*.41+.6), s2=sin(w*1.07+1.9*s1), s3=sin(w*2.63+2.1*s2), fine=1.-smoothstep(.25,1.1,fy);
        vec3 bed=mix(vec3(1.),vec3(1.07,.83,.70),smoothstep(.05,.85,s1));
        bed=mix(bed,vec3(1.12,1.09,1.02),(1.-smoothstep(-.95,-.35,s1))*.8);
        bed=mix(bed,vec3(.98,.68,.51),smoothstep(.72,.96,s2)*.62);
        bed*=(1.-fine*(.14*smoothstep(.60,.98,s3)-.07*(1.-smoothstep(-.95,-.4,s3))))*(1.+(streak-.55)*.85)*(.74+.47*grain);
        k=mix(k,mix(vec3(dot(bed,vec3(.333)))*vec3(1.03,.98,.92),bed,.80),steep);
      }
      c*=mix(vec3(1.),k,near);
      if(up<.66&&aw<.62&&vP.y>-16.5){
        vec2 cell=vec2(2.7,2.35), id=floor(m/cell); float h=gvH(id+7.);
        float group=smoothstep(.25,.85,sin(id.x*.55+2.*sin(id.y*.37))+.55*sin(id.x*.21-id.y*.8));
        if(h<.62&&group>0.){
          float h2=gvH(id.yx+19.), ww=.30+.24*h2, hh=.42+.34*h2;
          vec2 q=(m/cell-id-.5)*cell+vec2((h2-.5)*.7,(h-.5)*.5);
          float d=max(length(vec2(q.x,max(q.y-(hh-ww),0.)))-ww,-q.y-hh);
          float loft=group*(1.-smoothstep(.50,.66,up))*(1.-smoothstep(.22,.62,aw))*smoothstep(-16.5,-14.,vP.y);
          c=mix(c,c*1.17,(1.-smoothstep(.10-aw,.13+aw,d))*loft*step(.5,h2));
          float lit=step(.72,gvH(id+41.))*uDusk*(1.-.55*uNight);
          c=mix(c,mix(c*(.17+.20*smoothstep(-hh,hh,q.y)),vec3(1.,.52,.19)*.9,lit),(1.-smoothstep(-aw,aw,d))*loft);
        }
      }
      gl_FragColor=vec4(c,1.);
      #elif defined(GV_MASONRY)
      vec3 grain=texture2D(uErosion,vRock*.68).rgb;
      float textureK=clamp(dot(grain,vec3(.32,.44,.24)),0.,1.);
      // Stagger broad local stone courses with a derivative-filtered recess:
      // no extra map fetches or fine far-distance pattern.
      vec2 grid=vRock/vec2(.56,.29);
      grid.x+=.5*mod(floor(grid.y),2.);
      vec2 d=min(fract(grid),1.-fract(grid)), aa=max(fwidth(grid),vec2(.012));
      float joint=1.-min(smoothstep(.018-aa.x,.025+aa.x,d.x),smoothstep(.018-aa.y,.025+aa.y,d.y));
      // The broad mineral variation remains legible from the terrace; the
      // staggered courses disappear with distance rather than becoming stripes.
      float mottling=(textureK-.5)*.72;
      float relief=.17*joint*vWall*(1.-smoothstep(.08,.38,aa.y));
      gl_FragColor=vec4(vColour*vec3(1.09,1.03,.95)*(.95+mottling-relief),1.);
      #else
      vec3 grain=texture2D(uErosion,vRock*.48).rgb;
      float textureK=clamp(dot(grain,vec3(.32,.44,.24)),0.,1.);
      gl_FragColor=vec4(vColour*(.71+.52*textureK),1.);
      #endif
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }`});
  const tuff=new THREE.ShaderMaterial({name:'gvBasin',vertexColors:true,uniforms:U,
    defines:{GV_TUFF:1},extensions:{derivatives:true},vertexShader:rock.vertexShader,fragmentShader:rock.fragmentShader});
  const lights=new THREE.ShaderMaterial({name:'gvVillageLights',vertexColors:true,uniforms:U,
    vertexShader:`varying vec3 vC;uniform float uDusk;uniform float uNight;
      void main(){
        float time=smoothstep(color.x*.69,color.x*.69+.29,uDusk);
        float b=time*(1.-uNight*color.z*.78);
        vC=mix(mix(vec3(.105,.098,.098),vec3(.20,.25,.31),color.y*color.y)*(1.-uDusk*.90),vec3(1.,.31+.25*color.y,.12+.12*color.y)*(.63+color.y*.78),b);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec3 vC; void main(){
      gl_FragColor=vec4(vC,1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }`});
  for(const m of [rock,tuff,lights])m.userData.cast=m.userData.receive=false;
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
    const basin=-14.4+5.2*(1-sstep(10,50,d))-5.8*sstep(19,95,d)+sstep(26,230,d)*(15*Math.sin(.024*x-.007*z)+9*Math.sin(x*.049+.036*z))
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
  const n=196,K=41,g=new THREE.BufferGeometry(),verts=[],idx=[],colours=[],terrainUV=[];
  for(let j=0;j<K;j++)for(let i=0;i<n;i++){
    const d=4*Math.pow(560,j/(K-1)),a=i*TAU/n,x=Math.sin(a)*d,z=-Math.cos(a)*d;
    const h=ground(x,z)+sstep(30,140,d)*(.42*Math.sin(x*.071+z*.035)+.36*Math.cos(z*.051-x*.038));
    const under=1.6*sstep(8.6,10.5,d)*sstep(67,58,d)*sstep(1.56,1.40,Math.abs(Math.atan2(x,-z)));
    verts.push(x,h-under,z);terrainUV.push(x*.21,z*.21);
    const k=.5+.24*Math.sin(x*.038+z*.016)+.14*Math.sin(z*.091-x*.052),c=col(0xc8ae90);
    c.multiplyScalar(.83+.25*k);
    colours.push(c.r,c.g,c.b);
    if(j){const b=j*n+i,e=j*n+(i+1)%n; idx.push(b-n,e,b,e,b-n,e-n);}
  }
  g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(terrainUV,2));g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));g.setIndex(idx);g.computeVertexNormals();add(g,0,0,0,undefined,0,tuff);
  // Rock is a landscape, not a scatter of lathed objects. Long, asymmetric
  // tuff escarpments have broad shoulders, gullies, undercut-looking steps and
  // a weathered foot which plunges below the basin. Build the near ridges at
  // metre-scale resolution and the outer rim at lower resolution.
  const rockR=mulberry32(71241), townR=mulberry32(35508);
  const formations=[];
  const design=GV.valleyDesignQA={ridges:0,chimneys:0,nearHouses:0,farHouses:0,openings:0,rockCaves:0,lanes:0,doorProbe:null};
  function ridge(x,z,l,w,h,angle,detail,phase){
    B=sector(x,z);
    const co=Math.cos(angle),si=Math.sin(angle),p=[],ix=[],cs=[],uv=[];
    const fine=detail&&z<0&&Math.hypot(x,z)<100,nx=fine?54:detail?34:22, nz=fine?34:detail?22:14;
    const base=col(phase%3<1?0xd9bfa5:phase%3<2?0xc7ab92:0xdfc9ad);
    // Across the ridge: gently sloping talus, a steep eroded face, a shelf,
    // a broad rounded crest, then a different descending slope.
    const profile=[0,.035,.09,.19,.38,.68,.85,.91,.94,.98,.91,.87,.78,.70,.52,.28,.14,.07,0];
    const broad=[0,.13,.69,.92,.78,.97,.85,.68,.89,.76,.53,.17,0];
    function curve(a,u){const t=clamp(u,0,1)*(a.length-1),i=Math.min(a.length-2,Math.floor(t)),f=t-i;return lerp(a[i],a[i+1],f*f*(3-2*f));}
    const shape=(u,v)=>{
      const centre=.13*Math.sin(u*6.9+phase)+.068*Math.sin(u*15.3+phase);
      const width=.85+.14*Math.sin(u*11.7+phase)+.08*Math.sin(u*21.2-phase);
      const a=clamp((v-centre)/width*.5+.5,0,1), ridge=curve(profile,a);
      // Different-length gully heads, not a regular sinusoidal mountain chain.
      const cuts=.155*Math.pow(Math.max(0,Math.sin(u*31.7+phase+v*1.6)),4)
        +.088*Math.pow(Math.max(0,Math.sin(u*52.1+phase*2-v*2.7)),6);
      const spur=.055*Math.sin(u*14.3+v*8+phase)+.028*Math.cos(u*24.4-v*14);
      const taper=sstep(0,.14,u)*sstep(1,.86,u)*sstep(1,.86,Math.abs(v));
      return Math.max(0,(ridge*(.79+.30*curve(broad,u))-(cuts-spur)*Math.sin(PI*a))*taper);
    };
    formations.push({x,z,l,w,h,co,si,shape});design.ridges++;
    let run=0,lastB=0,lastH=0;
    for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
      const u=i/nx,v=2*j/nz-1, a=(u-.5)*l,b=v*w*.5;
      const X=x+a*co-b*si,Z=z+a*si+b*co;
      const r=shape(u,v),height=h*r, y=ground(X,Z)+height-1.6;
      p.push(X,y,Z);
      // Metric continuous surface coordinates. A single limestone photo
      // read follows the sculpture instead of shearing across world Z/Y.
      // R8: true length across the ridge (b and height used to cancel on the far slope and smear the photo).
      if(!j){run=0;}else run+=Math.hypot(b-lastB,height-lastH);
      lastB=b;lastH=height;uv.push(a*.40+phase,run*.40);
      const stratum=.94+.055*Math.sin(y*.67+X*.043+Z*.028)+.031*Math.sin(y*1.38+phase);
      const weather=.88+.16*r+.07*Math.sin(u*41.7+phase+v*4.2)+.04*Math.sin(v*18-u*27);
      // Gullies and feet hold shade, crests catch light: how far this point lies below its neighbours.
      const hollow=(shape(u-.014,v)+shape(u+.014,v)+shape(u,v-.06)+shape(u,v+.06))*.25-r;
      const k=stratum*weather*clamp(1-hollow*9,.52,1.13);cs.push(base.r*k,base.g*k,base.b*k);
      if(i&&j){const t=i*(nz+1)+j,q=t-nz-1;ix.push(q-1,q,t-1,q,t,t-1);}
    }
    // A few hand-cut-looking rooms/pigeon lofts on the exposed cliff faces.
    // Replace two triangles with real inward stone returns and a dark back;
    // a cave is cut into the same mesh, never pasted on as a black rectangle.
    if(detail&&z<-20&&Math.hypot(x,z)<105){
      const candidates=[],point=k=>new THREE.Vector3(p[k*3],p[k*3+1],p[k*3+2]);
      for(let i=8;i<nx-8;i++)for(let j=3;j<nz-3;j++){
        const t=i*(nz+1)+j,q=t-nz-1,ids=[q-1,q,t,t-1],P=ids.map(point);
        const n=P[1].clone().sub(P[0]).cross(P[3].clone().sub(P[0])).normalize();
        const c=P.reduce((v,p)=>v.add(p),new THREE.Vector3()).multiplyScalar(.25);
        const dy=Math.max(...P.map(v=>v.y))-Math.min(...P.map(v=>v.y));
        const facing=n.dot(new THREE.Vector3(-c.x,0,-c.z).normalize());
        const raised=c.y-ground(c.x,c.z);
        if(n.y<.68&&n.y>.06&&facing>.52&&dy>1.1&&dy<3.6&&raised>3.1&&raised<18)
          candidates.push({i,j,ids,P,n,c,score:facing-.04*Math.abs(dy-2.1)+.09*Math.sin(i*3.3+j*5.2+phase)});
      }
      candidates.sort((a,b)=>b.score-a.score);const chosen=[];
      for(const q of candidates)if(chosen.every(k=>k.c.distanceTo(q.c)>5.1)&&chosen.length<2)chosen.push(q);
      // Process offsets descending: earlier removal cannot shift later cells.
      for(const hole of chosen.sort((a,b)=>b.i-a.i||b.j-a.j)){
        const {i,j,ids,P,n,c}=hole;
        ix.splice(((i-1)*nz+j-1)*6,6);
        const inner=P.map(v=>c.clone().lerp(v,.83).addScaledVector(n,-1.15));
        const vertex=(v,colour,u,vv)=>{const k=p.length/3;p.push(v.x,v.y,v.z);cs.push(colour.r,colour.g,colour.b);uv.push(u,vv);return k;};
        const wall=col(0x9a8672),dark=col(0x53463b);
        for(let l=0;l<4;l++){
          const m=(l+1)%4,a=vertex(P[l],wall,0,0),b=vertex(P[m],wall,1,0),e=vertex(inner[m],wall,1,1),f=vertex(inner[l],wall,0,1);
          ix.push(a,b,e,a,e,f);
        }
        const k=inner.map((v,l)=>vertex(v,dark,l%2,l>1?1:0));ix.push(k[0],k[1],k[2],k[0],k[2],k[3]);
        design.rockCaves++;
      }
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ix);g.computeVertexNormals();add(g,0,0,0,undefined,0,tuff);
  }
  // Deliberately unequal ridge widths and directions, with the low eastern
  // opening and the main balloon corridor left clear. The near city sits at
  // the foot of the shoulders, not on a grid of isolated conical mountains.
  for(const [x,z,l,w,h,a] of [
    [-43,-36,60,34,32,-.72],[-78,-69,76,45,38,-.34],
    [45,-52,65,41,33,.88],[73,-99,91,53,42,-.19],
    [-41,-116,70,42,29,.28],[-115,-153,118,62,38,-.25],
    [111,-179,119,51,43,.93],[-48,28,73,43,38,.22],
    [37,31,61,44,32,-.45],[-102,22,82,49,39,-.44],
    [102,44,99,54,30,.41],[-115,109,121,63,38,.95],
    [66,119,105,66,34,-.23]
  ])ridge(x,z,l,w,h,a,true,rockR()*TAU);
  for(let i=0;i<22;i++){
    const a=TAU*(i+.22)/22+(rockR()-.5)*.24,d=190+rockR()*250;
    if(Math.cos(a)>.72&&Math.abs(Math.sin(a)-.135)<.36)continue;
    ridge(Math.sin(a)*d,-Math.cos(a)*d,75+rockR()*110,35+rockR()*66,22+rockR()*30,a+.8+(rockR()-.5)*.9,false,rockR()*TAU);
  }
  // A minority of real fairy-chimney shapes: stout pale necks and broad,
  // rounded darker capstones. Never an uncapped point, and never the mountain
  // skyline itself. The base blends into the broad surrounding talus.
  function chimney(x,z,r,h,seed){
    design.chimneys++;B=sector(x,z);const count=24,geo=new THREE.BufferGeometry(),p=[],ix=[],cs=[],uv=[];
    const rings=[[0,1.26],[.12,.99],[.33,.68],[.53,.47],[.70,.41],[.75,.39],[.765,.60],[.80,.71],[.86,.60],[.915,.41],[.965,.21],[1,.02]];
    for(let j=0;j<rings.length;j++){
      const [v,s]=rings[j],base=col(j>=6?0x8f7562:0xd9c3aa);
      for(let i=0;i<count;i++){
        const a=i/count*TAU,f=1+(j>=6?.11*Math.sin(7*a+seed*3+j)+.10*Math.sin(2*a+seed*2):0)+.09*Math.sin(5*a+seed+v)+.07*Math.sin(3*a-seed);
        const X=r*(Math.sin(a)*s*f+.19*v*Math.cos(seed)),Y=h*(v+.028*s*Math.sin(2*a+seed)),Z=r*(Math.cos(a)*s*f*.83+.17*v*Math.sin(seed));
        p.push(X,Y,Z);uv.push(a*r*.38,Y*.38);
        const k=.86+.11*Math.sin(a+seed)+.05*Math.cos(Y*.9);cs.push(base.r*k,base.g*k,base.b*k);
        if(j){const b=j*count+i,e=j*count+(i+1)%count;ix.push(b-count,e-count,b,e-count,e,b);}
      }
    }
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));geo.setIndex(ix);geo.computeVertexNormals();
    add(geo,x,ground(x,z)-1.4,z,undefined,0,tuff);
  }
  const CHIM=[[-24,-40,4.4,15],[-32,-52,4.1,13],[25,-35,4.5,15],[36,-46,3.8,12],[-54,-97,5.1,19],[58,-111,6.1,21]];
  for(const [x,z,r,h] of CHIM)
    chimney(x,z,r,h,rockR()*TAU);
  function reliefAt(x,z){
    let h=0;
    for(const f of formations){
      const a=(x-f.x)*f.co+(z-f.z)*f.si,b=-(x-f.x)*f.si+(z-f.z)*f.co;
      if(Math.abs(a)<f.l*.5&&Math.abs(b)<f.w*.5)h=Math.max(h,f.h*f.shape(a/f.l+.5,b/(f.w*.5))-1.6);
    }
    return h;
  }
  // The town itself: 266_gv_village.js.
  gvVillage({ground,reliefAt,U,design,chimneys:CHIM,mosques:[[-9,-67,1],[59,-112,1.09]]});
  // The two minarets give scale to the layers of dwellings.
  for(const [x,z,k] of [[-13,-67,1],[55,-112,1.09]]){
    B=sector(x,z);
    const y=ground(x,z);
    for(const [a,b,h,dy,c] of [[1.08,1.51,13,6.45,0xdcaf82],[.64,.82,8.21,17,0xf5cda9],[1.535,.82,1,13.3,0xe4c090],[1.516,1.52,.66,14.04,0xc99965],[.07,.82,5.4,23.74,0x605660],[.119,.12,.934,26.9,0xc39653]])
      add(cylG(a*k,b*k,h*k,12),x,y+dy*k,z,c);
  }
  // Olive trees and cypresses on separate terraces. No cards in walking range.
  for(let i=0;i<115;i++){
    const a=(R()-.5)*5.35,d=17+R()*127,x=Math.sin(a)*d,z=-Math.cos(a)*d;
    const slim=R()<.5,h=(slim?10:5.7)+R()*4.72;
    if(reliefAt(x,z)>1.5||(d<72&&Math.abs(a)<1.62)||GV.townAt.some(o=>Math.hypot(o.x-x,o.z-z)<7))continue;
    B=sector(x,z);
    B.add(planeUV(h*(slim?.31:1.074),h,[0,0,1,1]),MATS[slim?'gvcypress':'gvolive'],mtx(x,ground(x,z)+h*.46,z,0,-a));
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
