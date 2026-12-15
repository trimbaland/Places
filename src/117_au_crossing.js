// Single ocean plane. Filtered slopes at three physical scales. No planar camera,
// scene sampling or screen-space projection. Each eye uses its own world ray.
function auOcean() {
  const u=AU.sea={
    uTime:SHU.uTime,uSunDir:SHU.uSunDir,uMoonDir:SHU.uMoonDir,uSoft:SHU.uSoft,
    uSwell:{value:TEX.waterN},uBody:{value:new THREE.Color()},uEdge:{value:new THREE.Color()},
    uLight:{value:new THREE.Color()},uSun:{value:new THREE.Color()},uFoam:{value:new THREE.Color()},
    uMoonlight:{value:0},uNight:{value:0},uStorm:{value:0}
  };
  const m=new THREE.ShaderMaterial({
    name:'auAtlantic',uniforms:Object.assign({},SHU,u),
    vertexShader:`
      varying vec3 vPos;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        vPos=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 vPos;
      uniform float uTime,uSoft,uNight,uStorm,uMoonlight;
      uniform sampler2D uSwell;
      uniform vec3 uSunDir,uMoonDir,uBody,uEdge,uLight,uSun,uFoam;
      vec2 slope(vec2 p){return texture2D(uSwell,p).xy*2.-1.;}
      void main(){
        vec3 v=normalize(vPos-cameraPosition);
        vec2 xz=vPos.xz;
        float d=length(xz-cameraPosition.xz);
        float y=max(-v.y,.0001), t=uTime;
        vec2 p=xz+vec2(.26,2.7)*t;
        vec2 a=slope(p*vec2(.0041,.009));
        vec2 b=slope(mat2(.87,.49,-.49,.87)*p*.022+vec2(-.014,.011)*t);
        vec2 c=slope(p*.083+vec2(.028,-.025)*t);
        vec2 n=(a*.61+b*.37+c*.18)*(1.+.6*uStorm);
        float h=1.-smoothstep(.002,.135,y);
        vec2 dir=normalize(v.xz+vec2(.00001));
        vec3 l=uNight>.52?uMoonDir:uSunDir;
        vec2 ld=normalize(l.xz+vec2(.00001));
        float toward=max(dot(ld,dir),0.);
        float crossSlope=dot(n,vec2(dir.y,-dir.x)), along=dot(n,dir);
        float crest=clamp(.5+along*2.3+crossSlope*.55,.0,1.);
        float fres=pow(1.-clamp(y+along*.58,.0,1.),4.);
        vec3 sea=mix(uBody*(.66+crest*.55),uEdge,.18+.74*fres);
        sea+=uLight*pow(toward,15.)*(.14+.86*fres);
        // Bright broken path with a soft distant envelope in place of subpixel sparkles.
        float da=dir.x*ld.y-dir.y*ld.x;
        float width=.029+min(.14,y*.18)+.023*uStorm;
        float glow=exp(-abs(da)*8.0)*toward;
        float wave=da+crossSlope*(y+.14)*3.2;
        float vertical=along*2.9-y+l.y;
        float w=max(.017,fwidth(wave)*.5*uSoft);
        float streak=exp(-(wave*wave/(width*width+w*w)+vertical*vertical*13.));
        float gate=1.-smoothstep(95.,420.,d*uSoft);
        float sparkle=mix(exp(-da*da*233.)*.16,streak*streak*2.85,gate);
        sea+=uSun*toward*(sparkle+.06*glow)*exp(-abs(y-l.y)*1.55);
        sea=mix(sea,uEdge+uLight*pow(toward,9.)+uSun*.083*glow,h*h*.62);
        float moonTrack=exp(-da*da*128.)*(.24+.76*crest);
        sea+=vec3(.31,.40,.57)*uMoonlight*toward*(moonTrack*.28+sparkle*.36);
        // Prop wash from two screws, ruffled edges and a broader V to either side.
        float z=-xz.y-10., age=max(z,0.);
        float drift=(a.x*.72+b.y*.12)*min(1.8,.23+age*.012);
        float r=abs(xz.x+drift+sin(z*.055)*.52);
        // Blend the turbulent wash immediately behind the hull into a widening, broken wake.
        vec2 eddy=vec2(xz.x + 1.3*a.y,-xz.y);
        vec2 q=eddy + vec2(.12,2.15)*t;
        float undertow=slope(q*vec2(.083,.12)).x;
        float churn=slope(q*vec2(.27,.32)+b*1.9).y;
        float flecks=slope(q*vec2(.61,.77)+c*.41).x;
        float whitecaps=smoothstep(-.26,.46,undertow*.52+churn*.65+flecks*.32);
        float nearFeather=1.-smoothstep(2.0,5.9+age*.055,
            abs(xz.x + 1.1*b.y + .63*undertow));
        float nearWash=nearFeather*(.45+.55*whitecaps)
            *(1.-smoothstep(22.,112.,age));
        float widthWash=3.0+age*.03;
        float wander=2.3+age*.016+1.28*a.y+sin(age*.049)*.47;
        float core=1.-smoothstep(widthWash*.35,widthWash*1.3,abs(r-wander));
        // (Claude) the two screws' wash boils together into one broad field behind the stern, then tears into
        // patches with dark water between them as it spreads and fades (it read as two smooth stripes)
        float mid=1.-smoothstep(1.4+age*.022,4.6+age*.05,r);
        float boil=smoothstep(.30,.70,.5+undertow*.45+churn*.55+flecks*.35);
        float patches=smoothstep(.22,.78,.5+churn*.6+a.x*.55+flecks*.3);
        float prop=smoothstep(.10,.86,.54+a.y*.39+b.x*.43+c.y*.62);
        float wingAt=5.4+age*.216+2.9*b.x+1.1*a.y;
        float wing=1.-smoothstep(.38,2.36+age*.016,abs(r-wingAt));
        float ragged=smoothstep(.23,.78,.51+a.x*.54+b.y*.47+c.x*.39);
        float tear=mix(1.,patches*(.6+.4*patches),smoothstep(22.,130.,age));
        float wash=max(core,mid*(1.-smoothstep(60.,300.,age))*.9)*(.2+.8*boil)*(.5+.5*prop)*tear
            *smoothstep(8.,38.,age)*(1.-smoothstep(170.,480.,age));
        float outer=wing*(.065+.46*ragged)*exp(-age*.0081)*mix(1.,.35+.65*patches,smoothstep(30.,160.,age));
        float spray=(nearWash+wash+outer)*smoothstep(-2.0,4.0,z);
        // aerated water round the foam: paler, greener, before the white
        sea=mix(sea,uEdge*1.15+vec3(.02,.07,.06)*(1.-uNight),clamp(spray*1.6,0.,.55));
        sea=mix(sea,uFoam*(.68+.5*whitecaps),clamp(spray*(.55+.6*boil),0.,.95));
        gl_FragColor=vec4(sea,1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`
  });
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(30000,30000),m);
  sea.rotation.x=-PI/2;sea.position.y=-12;sea.name='Atlantic';scene.add(sea);
}
// Stern geometry and railings use the same contour as auWalk and the plan.
function auRim() {
  const line=[];
  for(let i=10;i>0;i--)line.push([-AU.width,AU.railZ+i*1.16]);
  for(let i=0;i<=24;i++){const a=(i/24-.5)*PI;line.push([AU.width*Math.sin(a),AU.railZ-AU.curve*Math.cos(a)]);}
  for(let i=1;i<=10;i++)line.push([AU.width,AU.railZ+i*1.16]);
  return line;
}
// Mitre each bend. Adjacent segments share one cross-section, eliminating
// the overlapping top faces of short beams on the curved part of the rail.
function auRail(line,m,y,w,h) {
  const side=(a,b)=>{
    const dx=b[0]-a[0], dz=b[1]-a[1], len=Math.hypot(dx,dz);
    return [-dz/len,dx/len];
  };
  const g=new THREE.BufferGeometry(),p=[],uv=[],idx=[];
  let d=0;
  const edges=m==='rail'
    ? [[-.72,1],[.72,1],[1,.61],[1,-.62],[.72,-1],[-.72,-1],[-1,-.62],[-1,.61],[-.72,1]]
    : [[-1,1],[1,1],[1,-1],[-1,-1],[-1,1]];
  const faces=edges.length-1;
  line.forEach((pt,i)=>{
    const a=i?side(line[i-1],pt):side(pt,line[1]);
    const b=i<line.length-1?side(pt,line[i+1]):a;
    const r=w*.5/(1+a[0]*b[0]+a[1]*b[1]);
    if(i)d+=Math.hypot(pt[0]-line[i-1][0],pt[1]-line[i-1][1]);
    let v=0;
    for(let j=0;j<faces;j++){
      const k=p.length/3;
      for(const [s,t] of [edges[j],edges[j+1]]){
        p.push(pt[0]+s*r*(a[0]+b[0]),y+t*h*.5,pt[1]+s*r*(a[1]+b[1]));
        uv.push(d,v);
        if(s===edges[j][0] && t===edges[j][1])
          v+=Math.hypot((edges[j+1][0]-s)*w/2,(edges[j+1][1]-t)*h/2);
      }
      if(i){const prev=k-faces*2;idx.push(prev,prev+1,k,k,prev+1,k+1);}
    }
  });
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();g.userData.metric=true;
  SB.add(g,AU.m[m]);
}
function auHull() {
  FLOOR_Y=0;
  const M=AU.m,F=auFrame(),line=auRim(),shape=new THREE.Shape();
  shape.moveTo(line[0][0],-line[0][1]);
  for(const [x,z] of line.slice(1))shape.lineTo(x,-z);
  shape.closePath();
  const g=new THREE.ShapeGeometry(shape),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*.26,uv.getX(i));
  g.userData.metric=true;
  F.put('teak',g,0,0,0,-PI/2);
  auRail(line,'rail',1.077,.143,.079);
  auRail(line,'gold',1.021,.076,.022);
  auRail(line,'hull',.065,.083,.13);
  auRail(line,'trim',-1.20,.024,.09);
  for(let i=0;i<line.length;i++){
    const [x,z]=line[i];
    F.cyl('hull',x,.589,z,.034,.964,8);
    F.cyl('gold',x,.10,z,.061,.19,10);
    F.cyl('trim',x,1.02,z,.053,.07,10);
    if(!i)continue;
    const [a,b]=line[i-1];
    for(const y of [.31,.55,.79])addRod(SB,M.hull,[a,y,b],[x,y,z],.014,6);
    // The hull narrows under the timber cap so looking over shows the waterline.
    const side=(m,y0,y1,k)=>{
      const verts=[a,y0,b,x,y0,z,a*k,y1,b*k,x*k,y1,z*k];
      const q=new THREE.BufferGeometry();
      q.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
      q.setIndex([0,1,2,2,1,3]);q.computeVertexNormals();SB.add(q,M[m]);
    };
    side('hull',.002,-1.25,1);side('ink',-1.25,-12.4,.86);
  }
  // Two forward companionways, protective coamings and an extra boat deck above.
  F.box('hull',0,1.96,9.34,16.86,3.96,.54);
  F.box('bootStripe',0,.14,9.065,16.80,.23,.14);
  for(const s of [-1,1]){
    F.box('crew',s*7.21,1.22,9.03,1.20,2.44,.19,.033);
    F.box('crew',s*7.21,1.23,8.922,1.31,2.54,.029);
    F.box('crew',s*7.21,1.18,8.89,1.15,2.35,.058,.021);
    F.panel('crewPlate',s*7.21,1.68,8.855,.64,.188,0,PI);
    F.box('ink',s*7.58,1.08,8.82,.06,.22,.075,.024);
    auCabinPort(s*8.132,1.72,8.986);
    pool(s*7.78,8.12,1.57,.88,2);
    for(let i=0;i<3;i++) {
      const z=8.38-i*.20;
      F.box('teak',s*7.27,.18-i*.049,z,1.08,.058,.235,.016);
      F.box('trim',s*7.27,.180-i*.049,z-.123,1.081,.032,.015);
    }
    colRect(s*7.27,8.18,.49,.34,0,'companionway sill');
    pool(s*7.25,8.2,2.3,.55,0);
  }
  // Keep a shallow roof over the salon, with the wide promenade awning beginning forward of the first boats.
  F.box('hull',0,3.78,4.28,12.80,.31,10.7,.09);
  F.box('ink',0,3.99,4.32,12.83,.12,10.68);
  F.box('hull',0,4.16,4.34,12.80,.24,10.65);
  F.box('hull',0,4.91,5.16,9.03,1.50,7.28,.11);
  F.box('hull',0,5.71,5.16,9.21,.155,7.38,.04);
  F.box('ink',0,5.39,1.512,8.91,.16,.075);
  for(const x of [-3.65,-2.55,-1.45,0,1.45,2.55,3.65]){
    F.box('crew',x,5.02,1.466,.67,.36,.074,.025);
    F.box('portGlass',x,5.02,1.422,.51,.24,.013);
  }
  for(const s of [-1,1]){
    F.box('hull',s*7.39,3.79,6.91,1.96,.24,4.99,.055);
    F.box('ink',s*8.38,3.89,6.91,.09,.092,4.98);
    // The forward end is supported by the bulkhead. A second pole would cut across the cabin glass.
    F.cyl('hull',s*7.93,1.82,5.65,.081,3.65,10);
    colCirc(s*7.93,5.65,.09,'awning post');
  }
  F.box('ink',0,3.91,-1.018,3.25,.63,.105,.009);
  F.panel('badge',0,3.91,-1.078,3.21,.60,0,PI);
  for(let i=-5;i<=5;i++) F.cyl('hull',i*1.18,4.77,-.925,.033,.98,8);
  for(const y of [4.55,4.85,5.18]) F.box(y===5.18?'wood':'hull',0,y,-.925,12.1,.042,.055);
  for(const s of [-1,1]){
    auBuoy(s*8.14,1.9,-s*PI/2);
    auBuoy(s*7.94,5.65,-s*PI/2);
    // Raked vermilion funnel, black cap, stays and two cowl vents.
    const o=auFrame(0,5.48,s===1?4.02:13.8);
    const at=y=>-.118*y;
    for (const [y,h,r,m] of [[.21,.42,1.72,'ink'],[2.23,3.64,1.46,'red'],[4.09,.13,1.48,'trim'],[4.68,1.06,1.49,'ink'],[5.24,.12,1.55,'ink']])
      o.cyl(m,0,y,at(y),r,h,40,r,-.118);
    for(let j=1;j<4;j++)o.put('ink',new THREE.TorusGeometry(1.46,.018,4,36),0,.69+.98*j,at(.69+.98*j),PI/2-.118);
    for(const d of [-1,1])addRod(SB,M.ink,[d*1.38,9.22,(s===1?4.02:13.8)-.48],[5.6*d,4.34,s===1?.27:7],.021,5);
    const v=auFrame(s*4.73,4.29,1.24,s*.42+PI);
    v.cyl('hull',0,.91,0,.31,1.83,20);
    v.put('hull',cylG(.64,.32,.73,24,true),0,1.97,.22,PI/2);
    v.put('red',latheG([[.234,.46],[.318,.26],[.556,0]],24),0,1.97,.601,-PI/2);
    v.cyl('ink',0,1.97,.148,.243,.022,24,.243,PI/2);
    v.ring('hull',0,1.97,.60,.62,.047,true);
  }
  F.box('hull',0,3.82,21.31,16.8,.48,23.25);
  // Set the first pair across the aft edge of the boat deck, in sight from both sets of chairs.
  for(const side of [-1,1])for(const z of [1.71,7.68])auLifeboat(side,z);
}
function auCabinPort(x,y,z){
  const f=auFrame(x,y,z,PI);
  f.cyl('ink',0,0,.03,.278,.062,36,.278,PI/2);
  f.cyl('cabinWall',0,0,.067,.213,.010,34,.213,PI/2);
  f.box('veneer',0,-.095,.078,.34,.128,.022,.007);
  f.box('cabinLamp',.057,.067,.084,.067,.093,.012,.005);
  f.box('ink',.057,.009,.085,.018,.095,.008,.003);
  f.box('veneer',-.084,-.009,.071,.104,.131,.012,.005);
  f.box('cabinWall',-.083,.076,.088,.056,.14,.013);
  f.cyl('portGlass',0,0,.109,.222,.014,34,.222,PI/2);
  f.ring('trim',0,0,.123,.238,.021,true,36);
  for(let i=0;i<8;i++){
    const a=i*TAU/8;
    f.cyl('gold',.249*Math.sin(a),.249*Math.cos(a),.135,.010,.011,8,.010,PI/2);
  }
}
function auLifeboat(side,z){
  const x=side*(z>5?8.54:7.12),Y=4.57, M=AU.m,q=auFrame(x,Y,z);
  // Lapstrake silhouette with a navy sheer line and a fitted canvas cover.
  q.put('hull',ellG(.99,.54,2.63,28,11),0,0,0);
  q.put('ink',ellG(1.006,.129,2.665,28,7),0,.167,0);
  q.put('cream',ellG(.993,.285,2.629,28,9),0,.225,0);
  for(const end of [-1,1]){
    const hookZ=z+end*1.75, inner=side*5.70;
    const points=[[inner,4.32,hookZ],[inner,5.31,hookZ],[side*5.91,5.94,hookZ],
                  [(inner+x)*.5,6.21,hookZ],[x,6.15,hookZ]];
    const davit = new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    SB.add(new THREE.TubeGeometry(davit,18,.090,9,false),M.hull);
    q.cyl('gold',0,1.54,end*1.75,.107,.10,12,.107,0,0,PI/2);
    const wireX=x-side*.055;
    for(const offset of [-.08,.08]){
      addRod(SB,M.ink,[wireX,6.07,hookZ+offset],[wireX,Y+.52,hookZ+offset],.015,5);
    }
    q.box('rail',side*.11,-.39,end*1.31,.55,.16,.23,.03);
  }
  // The boat number boards are visible from the stern even if the cover is in shadow.
  q.box('ink',0,.179,-2.54,.59,.14,.069,.015);
  for(const dx of [-.215,0,.215])q.box('trim',dx,.179,-2.585,.046,.082,.018);
}
function auBuoy(x,z,yaw) {
  const f=auFrame(x,1.27,z,yaw);
  f.ring('red',0,0,0,.32,.085,true,36);
  f.ring('cream',0,0,0,.425,.012,true,36);
  for(let j=0;j<4;j++){
    const a=PI/4+j*PI/2;
    f.put('hull',new THREE.TorusGeometry(.32,.090,9,6,.41),0,0,0,0,0,a-.205);
    f.box('cream',.397*Math.cos(a),.397*Math.sin(a),0,.09,.035,.038,0,0,0,a);
  }
}
function auChair(x,z,yaw) {
  const f=auFrame(x,0,z,yaw);
  // Slatted teak frames, brass hinge, stripe ticking, loose headrest and folded throw.
  for(const s of [-1,1]){
    f.box('wood',s*.382,.353,.11,.067,.09,1.58,.018);
    f.box('wood',s*.38,.789,-.51,.067,.982,.075,.018,-.40);
    for(const k of [-1,1]) f.box('wood',s*.378,.267,.035+k*.314,.064,.587,.078,.015,k*.58);
    f.box('wood',s*.405,.607,-.006,.099,.056,.86,.021);
    f.box('wood',s*.401,.49,.29,.054,.23,.051,.015);
    f.cyl('trim',s*.426,.37,-.32,.043,.036,12,.043,0,0,PI/2);
  }
  for(let j=0;j<10;j++)f.box('wood',0,.345,-.32+.132*j,.721,.038,.112);
  f.box('cream',0,.429,.294,.686,.129,1.28,.047);
  f.box('cream',0,.789,-.45,.687,.907,.142,.046,-.40);
  f.panel('stripe',0,.498,.31,.60,1.14,-PI/2);
  f.panel('stripe',0,.817,-.38,.60,.809,-.40);
  f.panel('stripe',0,.761,-.520,.60,.809,.40,PI);
  for(const y of [.52,1.098]){
    const z=-.55-.423*(y-.839);
    f.box('wood',0,y,z,.776,.049,.049,.014,-.40);
    for(const s of [-1,1])f.cyl('gold',s*.328,y,z-.028,.018,.012,10,.018,1.17);
  }
  f.box('cream',0,1.01,-.392,.497,.151,.106,.049,-.40);
  auDrape(f);
  if(Math.abs(x)>4){
    f.box('paperEdge',.08,.512,.39,.284,.018,.212,.007,0,.17);
    f.panel('paper',.08,.522,.39,.28,.208,-PI/2,.17);
  }
  // A seat and a separate footrest. Seated viewpoints are valid inside a circular chair.
  colCirc(x-.29*Math.sin(yaw),z-.29*Math.cos(yaw),.464,'chair');
  colRect(x+.571*Math.sin(yaw),z+.571*Math.cos(yaw),.414,.387,yaw,'chair');aoBlob(x,z,.46,1.02,.54,yaw);
}
function auDrape(f){
  // Continuous woven cloth as it bends over the arm and hangs with unequal folds.
  const cloth=new THREE.PlaneGeometry(1,1,18,28), p=cloth.attributes.position;
  const lip=[[-.284,.665],[-.401,.669],[-.468,.647],[-.492,.592],[-.477,.474]];
  for(let i=0;i<p.count;i++){
    const across=p.getX(i)+.5, drop=.5-p.getY(i);
    const k=Math.min(lip.length-2,Math.floor(drop*(lip.length-1)));
    const fraction=drop*(lip.length-1)-k;
    const x=lerp(lip[k][0],lip[k+1][0],fraction);
    const y=lerp(lip[k][1],lip[k+1][1],fraction);
    const fold=Math.sin(across*TAU*3.1+drop*.9)*(.003+.017*drop);
    p.setXYZ(i,x+fold,y+fold*.38-.012*across*drop,-.27+across*.355);
  }
  cloth.computeVertexNormals();
  f.put('throw',cloth,0,0,0);
  for(let j=0;j<13;j++){
    const z=-.264+j*.028, x=-.477+Math.sin(j*TAU*.24+.9)*.017;
    f.box('rope',x,.462-.012*j/12,z,.005,.026,.005,0,0,0,.13*Math.sin(j*.8));
  }
}
function auDrink(x,y,z){
  const f=auFrame(x,y,z);
  f.cyl('ink',0,.006,0,.078,.012,22);
  f.turn('glass',0,.012,0,[[0,0],[.047,0],[.046,.006],[.009,.016],[.005,.10],[.024,.11],[.072,.154],[.077,.173],[.073,.173],[.070,.156],[.019,.117],[0,.113]],26);
  f.cyl('drink',0,.149,0,.066,.048,24,.017);
  f.ring('trim',0,.184,0,.075,.0015,false,24);
  f.cyl('citrus',.064,.188,0,.034,.009,16,.034,1.32);
  f.cyl('cream',.064,.19,.0075,.029,.002,16,.029,1.32);
  f.cyl('citrus',.064,.191,.0105,.026,.002,16,.026,1.32);
  for(let j=0;j<4;j++)f.box('cream',.064,.191,.0125,.051,.0016,.001,0,0,0,j*PI/4);
}
function auTable(x,z,onDeck){
  const f=auFrame(x,0,z),r=onDeck?.394:.485,h=.635;
  f.turn('gold',0,0,0,[[0,.008],[.226,.008],[.224,.037],[.131,.052],[.055,.09],[.041,.48],[.068,.535],[.15,.587],[0,.59]],24);
  f.cyl('ink',0,.301,0,.046,.36,14);
  f.cyl('gold',0,.59,0,r,.043,32);
  f.cyl('stone',0,.622,0,r-.015,.026,32);
  f.ring('trim',0,.627,0,r-.006,.01,false,32);
  colCirc(x,z,r,'table');aoBlob(x,z,r+.14,r+.14,.42);
  auDrink(x+.19,h,z+.064);
  f.panel('card',-.105,h+.003,.05,.202,.133,-PI/2,-.26);
  if(onDeck){
    f.turn('gold',0,h,-.202,[[0,0],[.069,0],[.078,.022],[.05,.057],[.036,.105],[.034,.19],[.087,.204],[.085,.216],[0,.216]],16);
    f.cyl('deck',0,h+.268,-.202,.096,.112,20,.113);
    f.ring('trim',0,h+.322,-.202,.095,.008);
    f.cyl('gold',0,h+.334,-.202,.034,.021,12);
    hitBox('Deck lamp',x,.899,z-.202,.24,.26,.24,'string');
    halo(x,.9,z-.202,.39,[1,.58,.24],0);pool(x,z,1.64,.62,0);
  } else kitFlowers(SB,x-.043,h,z-.227,.83,'blush');
  hitBox('Invitation',x-.105,h+.019,z+.05,.24,.04,.16,'auNote');
}
function auPromenade(){
  for(const s of [-1,1]){
    const x=s*3.69;
    auChair(x-.91,-4.31,PI-.105); auChair(x+.91,-4.31,PI+.105);
    auTable(x,-5.45,true);
    PL[s<0?'auPort':'auStarboard']=[x,1.24,-5.65];
    for(const [dx,z] of [[1.42,-8.10],[6.83,-2.08],[7.43,4.92]]){
      const lx=s*dx, lamp=auFrame(lx,0,z);
      lamp.cyl('trim',0,.077,0,.122,.154,10);
      lamp.cyl('gold',0,.452,0,.046,.75,10);
      lamp.cyl('deck',0,.862,0,.084,.152,12);
      lamp.cyl('ink',0,.961,0,.119,.049,12);
      lamp.ring('trim',0,.797,0,.094,.011,false,16);
      halo(lx,.862,z,.45,[1,.64,.31],0);
      pool(lx,z,2.15,1.06,0);
      colCirc(lx,z,.13,'deck lantern');
    }
    const mooring=auFrame(s*5.07,0,-7.72,s*.21);
    for(const dx of [-.26,.26]){
      mooring.cyl('ink',dx,.17,0,.09,.31,12);
      mooring.cyl('gold',dx,.33,0,.126,.036,12);
      for(let j=0;j<4;j++)mooring.ring('rope',dx,.12+j*.049,0,.098,.022,false,16);
    }
    for(let j=0;j<4;j++)mooring.ring('rope',.44,.035+j*.012,.39,.16+j*.037,.018,false,24);
    colRect(s*5.07,-7.72,.4,.18,0,'mooring bitts');
  }
  const f=auFrame(4.96,0,-.43,PI);
  f.box('wood',0,1.94,0,.1,.069,.64);
  f.turn('gold',0,1.49,.229,[[.182,0],[.196,.024],[.16,.063],[.123,.154],[.098,.287],[.04,.327],[.032,.405],[0,.411]],28);
  f.ring('trim',0,1.537,.229,.169,.009);
  f.cyl('ink',0,1.43,.229,.011,.165,10);
  f.put('trim',ellG(.037,.037,.037,10,6),0,1.365,.229);
  f.cyl('cream',0,1.25,.229,.013,.18,8);
  hitBox('Ship’s bell',4.96,1.52,-.66,.47,.81,.45,'auBell');
  colCirc(4.96,-.64,.20,'bell');
}

// A westbound packet, on a shallow diagonal. One vertex-colour batch and
// one night window band. Motion slows near the horizon and never resets in view.
function auPacket(){
  const ship=AU.packet=new THREE.Group(), b=new Builder();
  const steel=stdMat('auDistantHull',{vertexColors:true,roughness:.9,cast:false,receive:false},{key:'auFarDry',noWet:true});
  const block=(m,x,y,w,h,d,z=0,sz=0)=>b.add(boxG(w,h,d),m==='far'?AU.m.far:steel,mtx(x,y,z,0,0,sz),m==='far'?{}:{color:col(m)});
  const white=0xe3dad1,navy=0x233447;
  block(navy,0,3,111,8,15);
  block(navy,-54,5,9,6,14.54,0,-.26);block(navy,52,6,14,6,14.54,0,.20);
  block(white,-2,8.3,86,3.8,14);
  block(white,-4,11.4,73,3.2,13);
  block(white,-14,14.43,41,3.2,12);
  block(white,-25,17,16,2.5,13);
  for(const [y,z,w] of [[8.3,7.05,80],[11.6,6.55,65],[14.8,6.05,25]]){
    for(let i=0;i<w;i+=4)block('far',i-w/2+(y>13?-14:-3),y,2.54,.98,.26,z);
  }
  for(const x of [-12,8]){
    block(0xa04227,x,17.2,6.1,12,6,0,-.126);
    block(navy,x+.8,23.19,6.21,2.67,6.2,0,-.126);
  }
  for(const x of [-38,34]){
    block(navy,x,20,.60,21,1);block(navy,x,26,8,.45,.49);
    block('far',x,30.65,1.48,1.24,1.24);
  }
  b.build(ship,'auPacket');ship.position.set(-216,-12,-781);ship.rotation.y=-.25;scene.add(ship);
}
function auPassage() {
  const t=ENV.time;
  AU.packet.position.set(-216-1.83*t,-12,-781-3.16*t);
}
