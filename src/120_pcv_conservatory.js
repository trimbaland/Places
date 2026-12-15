// The Palm Court, 1895. Metres; +Z looks towards the fanlight and garden.
// v84 budget: one animated glass surface, two point lights, no interior rain particles,
// no reflection capture, foliage as opaque curved geometry in one mesh.
const PCV={m:{}, glass:null, flash:0, next:12, audio:null, thunder:-1, seed:1895};
function pcvRand(){PCV.seed=(Math.imul(1664525,PCV.seed)+1013904223)>>>0;return PCV.seed/4294967296;}
function pcvRange(a,b){return a+(b-a)*pcvRand();}
function pcvBox(m,x,y,z,w,h,d,rx=0,ry=0,rz=0){SB.add(boxG(w,h,d),PCV.m[m],mtx(x,y,z,rx,ry,rz));}
function pcvRod(m,a,b,r=.025,n=6){addRod(SB,PCV.m[m],a,b,r,n);}
function pcvTurn(m,x,y,z,p,n=16){SB.add(latheG(p,n),PCV.m[m],mtx(x,y,z));}
function pcvRing(m,x,y,z,r,t,rx=0,ry=0){SB.add(new THREE.TorusGeometry(r,t,5,24),PCV.m[m],mtx(x,y,z,rx,ry,0));}
function pcvMat(){
  const M=PCV.m;
  const plain=(n,c,r=.7,extra={})=>M[n]=stdMat('pcv'+n,{color:c,roughness:r,envMapIntensity:0,...extra},{noWet:true,key:'pcvPlain'});
  plain('iron',0xc9c3ab,.59);plain('bronze',0x59422a,.42,{metalness:.25});
  plain('base',0x9b8b72,.88);plain('stone',0xc5b29a,.85);plain('soil',0x29251b,.98);
  plain('pot',0x92704e,.85);plain('china',0xcdd6cb,.41);plain('blue',0x304968,.55);
  plain('wood',0x91683d,.65);
  const [weave,wg]=kitCv(128,128);wg.fillStyle='#8a6942';wg.fillRect(0,0,128,128);
  for(let i=0;i<128;i+=8){for(let j=0;j<128;j+=8){wg.fillStyle=(i+j)%16===0?'#c3a177':'#6b5035';wg.fillRect(i,j+1,7,6);wg.fillStyle='#d2b58b';wg.fillRect(i+1,j+1,5,1);}}
  const wt=canvasTex(weave);wt.wrapS=wt.wrapT=THREE.RepeatWrapping;plain('weave',0xffffff,.86,{map:wt,tile:.16});plain('cush',0xa99c79,.91);plain('burgundy',0x793c42,.93);
  plain('paper',0xe4d2a6,.94);plain('book',0x52624b,.83);plain('lamp',0xffbb62,.7,{emissive:col(0xffb04d),emissiveIntensity:1.5});
  for(let i=0;i<5;i++)plain('tile'+i,[0x756b60,0x82786c,0x928575,0x786f67,0x998e7c][i],.72);
  // Subtle limestone grain shared across the five floor tints; no extra normal reads.
  const [st,sg]=kitCv(256,256);sg.fillStyle='#c9c4b9';sg.fillRect(0,0,256,256);
  for(let i=0;i<8500;i++){let x=pcvRange(0,256),y=pcvRange(0,256);sg.fillStyle=i%2?'#746f6418':'#f5f1df22';sg.fillRect(x,y,pcvRange(.4,3),pcvRange(.4,2));}
  const stoneTex=canvasTex(st);stoneTex.wrapS=stoneTex.wrapT=THREE.RepeatWrapping;
  for(let i=0;i<5;i++){M['tile'+i].map=stoneTex;M['tile'+i].userData.tile=.8;}
  // One repeatable floral print for the hero upholstery; no alpha or extra passes.
  const [cv,g]=kitCv(512,512);
  g.fillStyle='#b6a58a';g.fillRect(0,0,512,512);
  for(let i=0;i<22;i++){
    const x=pcvRange(0,512),y=pcvRange(0,512);
    g.strokeStyle='#65745b';g.lineWidth=3;g.beginPath();g.moveTo(x,y+24);g.quadraticCurveTo(x-15,y+5,x,y);g.stroke();
    for(let k=0;k<5;k++){const a=k*TAU/5;g.fillStyle=k%2?'#8c5155':'#ad7275';g.beginPath();g.ellipse(x+Math.cos(a)*9,y+Math.sin(a)*9,10,6,a,0,TAU);g.fill();}
    g.fillStyle='#d6b67b';g.beginPath();g.arc(x,y,4,0,TAU);g.fill();
  }
  const tx=canvasTex(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
  plain('floral',0xffffff,.93,{map:tx});
  const [rug,rg]=kitCv(768,512);
  rg.fillStyle='#664044';rg.fillRect(0,0,768,512);
  for(const [inset,c,w] of [[14,'#c1a37c',9],[28,'#323f3b',18],[47,'#b48a64',5],[61,'#9c6d5b',3]]){
    rg.strokeStyle=c;rg.lineWidth=w;rg.strokeRect(inset,inset,768-2*inset,512-2*inset);
  }
  for(let x=85;x<700;x+=62)for(let y=90;y<450;y+=66){rg.strokeStyle='#aa8c69';rg.lineWidth=2;rg.beginPath();rg.moveTo(x-17,y);rg.lineTo(x,y-21);rg.lineTo(x+17,y);rg.lineTo(x,y+21);rg.closePath();rg.stroke();}
  rg.fillStyle='#3e5148';rg.beginPath();rg.ellipse(384,256,130,95,0,0,TAU);rg.fill();
  rg.strokeStyle='#d1ae79';rg.lineWidth=5;rg.stroke();
  plain('rug',0xffffff,.98,{map:canvasTex(rug)});
}
function pcvRoof(x){return 4.35+3.05*Math.sqrt(Math.max(0,1-(x/6)**2));}
function pcvShell(){
  // 12 x 19.2 m, six 3.2 m bays, a continuous central promenade.
  cover(-6,-9.6,6,9.6,(x)=>pcvRoof(x),.95);
  pcvBox('base',0,-.15,0,12.1,.28,19.3);
  for(let i=0;i<12;i++)for(let j=0;j<24;j++){
    const x=-5.5+i,z=-9.2+j*.8;
    pcvBox('tile'+Math.floor(pcvRand()*5),x,-.014,z,.988,.028,.788);
  }
  for(const s of [-1,1]){
    pcvBox('base',s*6,.30,0,.30,.60,19.2);
    pcvBox('stone',s*6,.61,0,.40,.10,19.3);
    for(let j=0;j<=12;j++){
      const z=-9.6+j*1.6;
      pcvBox('iron',s*6,2.43,z,.07,3.65,.07);
      if(j%2===0){
        pcvTurn('iron',s*5.97,.65,z,[[.17,0],[.19,.09],[.12,.20],[.085,.31],[.085,3.42],[.14,3.54],[.18,3.62]],12);
        pcvBox('iron',s*5.97,4.31,z,.33,.13,.33);
      }
    }
    for(const y of [1.03,2.75,4.31])pcvBox('iron',s*6,y,0,.10,.07,19.2);
    for(let j=0;j<6;j++){
      const z=-8+j*3.2;
      // Cast-iron quatrefoils and diagonal brackets below the eaves.
      pcvRing('iron',s*5.93,3.89,z,.21,.024,0,PI/2);
      for(const d of [-1,1]){
        pcvRod('iron',[s*5.93,3.55,z+d*1.20],[s*5.93,4.30,z+d*.45],.035);
        pcvRing('iron',s*5.93,4.03,z+d*.51,.135,.018,0,PI/2);
        pcvRod('iron',[s*5.93,3.92,z+d*.50],[s*5.93,4.29,z+d*.81],.018);
      }
    }
  }
  const roofPts=[];for(let i=0;i<=16;i++){let a=PI-i*PI/16;roofPts.push([6*Math.cos(a),4.35+3.05*Math.sin(a)]);}
  for(let j=0;j<=12;j++){
    const z=-9.6+j*1.6;
    for(let i=0;i<16;i++){const a=roofPts[i],b=roofPts[i+1];pcvRod('iron',[a[0],a[1],z],[b[0],b[1],z],j%2===0?.055:.026,6);}
  }
  for(const [x,y] of roofPts)pcvRod('iron',[x,y,-9.6],[x,y,9.6],.025,6);
  for(const z of [-9.6,9.6]){
    pcvBox('base',0,.30,z,12,.60,.30);
    pcvBox('stone',0,.61,z,12.1,.10,.40);
    for(let x=-5.25;x<=5.25;x+=1.5)pcvBox('iron',x,(pcvRoof(x)+.65)/2,z,.075,pcvRoof(x)-.65,.10);
    for(const y of [1.03,2.75,4.31])pcvBox('iron',0,y,z,12,.075,.10);
    // Closed garden doors deliberately read as doors, not a walkable route.
    pcvBox('iron',0,.42,z,2.38,.80,.13);
    for(const x of [-1.19,0,1.19])pcvBox('iron',x,1.97,z,.12,3.94,.15);
    pcvBox('iron',0,2.89,z,2.45,.12,.15);
    for(let i=0;i<12;i++){
      const a=i*PI/12,b=(i+1)*PI/12;
      pcvRod('iron',[1.19*Math.cos(a),2.90+1.19*Math.sin(a),z],[1.19*Math.cos(b),2.90+1.19*Math.sin(b),z],.048);
      if(i%2===0)pcvRod('iron',[0,2.90,z],[1.19*Math.cos(a),2.90+1.19*Math.sin(a),z],.022);
    }
    for(const s of [-1,1])pcvRing('bronze',s*.12,1.05,z-.10*Math.sign(z),.055,.014,0,0);
    for(let i=1;i<16;i++){
      const [x,y]=roofPts[i];pcvRod('iron',[x,4.35,z],[x,y,z],.024);
    }
  }
  // Glass panes share ONE geometry and material. Each bay gets its own UVs,
  // with slight phase differences so the rain does not move in lockstep.
  const pos=[],uv=[];
  function quad(a,b,c,d,k){for(const [p,u,v] of [[a,0,0],[b,1,0],[c,1,1],[a,0,0],[c,1,1],[d,0,1]]){pos.push(...p);uv.push(u+k*.173,v);}}
  for(const s of [-1,1])for(let j=0;j<12;j++){
    const z=-9.6+j*1.6;quad([s*5.99,.65,z],[s*5.99,.65,z+1.6],[s*5.99,4.35,z+1.6],[s*5.99,4.35,z],j+s*2);
  }
  for(let j=0;j<12;j++)for(let i=0;i<16;i++){
    const z=-9.6+j*1.6,a=roofPts[i],b=roofPts[i+1];
    quad([a[0],a[1],z],[a[0],a[1],z+1.6],[b[0],b[1],z+1.6],[b[0],b[1],z],i+j);
  }
  for(const z of [-9.59,9.59])for(let i=0;i<16;i++){
    const a=roofPts[i],b=roofPts[i+1];quad([a[0],.65,z],[b[0],.65,z],[b[0],b[1],z],[a[0],a[1],z],i);
  }
  const [cv,g]=kitCv(256,512);g.clearRect(0,0,256,512);
  for(let i=0;i<100;i++){
    const x=pcvRange(0,256),y=pcvRange(0,512),h=pcvRange(8,100),w=pcvRange(.4,1.6);
    const grad=g.createLinearGradient(x,y,x,y+h);grad.addColorStop(0,'rgba(255,255,255,0)');grad.addColorStop(.85,'rgba(255,255,255,.65)');grad.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=grad;g.fillRect(x,y,w,h);
  }
  const rt=canvasTex(cv);rt.wrapS=rt.wrapT=THREE.RepeatWrapping;
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
    uniforms:{uTime:SHU.uTime,uRain:{value:rt},uFlash:{value:0},uWet:{value:1}},
    vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 vUv; uniform sampler2D uRain; uniform float uTime,uFlash,uWet; void main(){float r=texture2D(uRain,vec2(vUv.x,vUv.y-uTime*.34)).a*uWet; gl_FragColor=vec4(mix(vec3(.24,.36,.48),vec3(.75,.84,1.),clamp(r*1.2+uFlash*.48,0.,1.)),.045+r*.29+uFlash*.07);}'});
  PCV.glass=new THREE.Mesh(geo,mat);PCV.glass.renderOrder=4;scene.add(PCV.glass);
}
function pcvSeat(x,z,ry,w){
  const f=kitP(SB,x,0,z,ry),M=PCV.m;
  const b=(m,a,y,c,W,H,D)=>f(boxG(W,H,D),M[m],a,y,c);
  b('weave',0,.37,0,w,.14,.68);b('floral',0,.49,.02,w-.10,.17,.63);
  b('weave',0,.76,-.34,w,.64,.08);b('floral',0,.78,-.27,w-.11,.45,.14);
  for(const s of [-1,1]){
    for(const zz of [-.25,.25])f(cylG(.035,.046,.34,8),M.wood,s*(w/2-.07),.17,zz);
    b('wood',s*(w/2-.06),.69,0,.09,.07,.76);
    b('wood',s*(w/2-.06),.55,.28,.065,.25,.065);
    for(let k=0;k<8;k++)b('wood',s*(w/2-.06),.53,-.30+k*.076,.024,.24,.024);
  }
  for(let i=0;i<Math.floor(w/.075);i++)b('wood',-w/2+.04+i*.075,.79,-.39,.025,.51,.025);
  colRect(x,z,w/2,.41,ry,'wicker seat');
}
function pcvLamp(x,y,z,key){
  pcvBox('bronze',x,y-.26,z,.24,.06,.24);
  pcvBox('lamp',x,y,z,.16,.35,.16);
  for(const a of [-1,1])for(const b of [-1,1])pcvRod('bronze',[x+a*.115,y-.24,z+b*.115],[x+a*.085,y+.24,z+b*.085],.018);
  pcvTurn('bronze',x,y+.22,z,[[.17,0],[.13,.08],[.035,.16],[0,.19]],8);
  pool(x,z,key?2.25:2.7,key?.68:.42,1);
  if(key){PL[key]=[x,y,z];hitBox('Lantern',x,y,z,.38,.65,.38,'lanterns');}
}
function pcvFurniture(){
  // West drawing-room nook, east reading nook, long clear centre aisle.
  const g=new THREE.PlaneGeometry(3.35,3.9);SB.add(g,PCV.m.rug,mtx(-3.75,.003,-4.35,-PI/2,0,0));
  pcvSeat(-4.65,-4.3,PI/2,1.83);pcvSeat(-3.35,-5.87,0,.84);
  pcvSeat(4.55,4.6,-PI/2,1.46);
  kitRoundTable(SB,-3.35,-4.25,.43,.59,PCV.m.wood);
  kitRoundTable(SB,3.47,4.65,.35,.58,PCV.m.wood);
  pcvBox('book',-3.48,.602,-4.12,.25,.012,.18,0,.17);
  pcvBox('paper',-3.48,.630,-4.12,.235,.043,.168,0,.17);
  pcvBox('book',-3.48,.657,-4.12,.25,.011,.18,0,.17);
  pcvBox('burgundy',-3.46,.686,-4.11,.22,.04,.15,0,-.17);
  pcvTurn('china',-3.15,.60,-4.12,[[0,0],[.085,0],[.087,.008],[.068,.012],[0,.013]],20);
  pcvTurn('china',-3.15,.615,-4.12,[[.035,0],[.052,.015],[.067,.085],[.063,.091],[.055,.086],[.038,.022],[.028,.015]],20);
  pcvRing('china',-3.075,.666,-4.12,.034,.008,0,0);
  pcvLamp(-3.40,.88,-4.44,'pcvTea');pcvLamp(3.50,.85,4.55,'pcvRead');
  for(const s of [-1,1])for(const z of [-8,-1.6,1.6,8])pcvLamp(s*5.72,2.55,z,null);
  // A garden pedestal with a carved urn rather than an expensive statue.
  for(const s of [-1,1]){
    pcvBox('stone',s*3.05,.18,7.9,.78,.36,.78);
    pcvBox('stone',s*3.05,.67,7.9,.54,.72,.54);
    pcvBox('stone',s*3.05,1.05,7.9,.76,.12,.76);
    pcvTurn('stone',s*3.05,1.12,7.9,[[.17,0],[.19,.10],[.29,.18],[.36,.35],[.32,.46],[.37,.51],[.36,.55],[.29,.55]],20);
    colCirc(s*3.05,7.9,.43,'pedestal');
  }
}
function pcvPlants(){
  // Opaque curved leaves, individual leaflets, stems and petals, no sprites.
  const P=[],C=[];const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  function leaf(a,b,w,c,curve=.20){
    const delta=b.clone().sub(a),side=new THREE.Vector3(-delta.z,0,delta.x);
    if(side.lengthSq()<.00001)side.set(1,0,0);side.normalize();
    const sections=[];
    for(let i=0;i<=4;i++){
      const t=i/4,p=a.clone().lerp(b,t);p.y+=Math.sin(t*PI)*delta.length()*curve;
      const width=Math.sin(PI*t)**.78*w;const l=p.clone().addScaledVector(side,width),r=p.clone().addScaledVector(side,-width);
      l.y-=width*.32;r.y-=width*.32;sections.push([l,p,r]);
    }
    function tri(a,b,d,k){for(const p of [a,b,d]){P.push(p.x,p.y,p.z);C.push(c.r*k,c.g*k,c.b*k);}}
    for(let i=0;i<4;i++)for(let s=0;s<2;s++){const a=sections[i][s],b=sections[i][s+1],d=sections[i+1][s],e=sections[i+1][s+1];if(i>0)tri(a,b,d,s?.92:1.08);if(i<3)tri(b,e,d,s?.92:1.08);}
  }
  const greens=[0x254a31,0x42673a,0x668249,0x365e42,0x779354].map(x=>new THREE.Color(x));
  function pot(x,z,r,h,china=false){
    pcvTurn(china?'china':'pot',x,0,z,[[r*.65,0],[r*.76,.045],[r*.93,h*.72],[r,h*.90],[r*1.035,h*.96],[r*1.035,h],[r*.88,h],[r*.87,h*.89]],16);
    pcvTurn('soil',x,h*.9,z,[[0,0],[r*.88,0],[r*.88,.018],[0,.018]],12);
    if(china)for(const yy of [.25,.78])pcvRing('blue',x,h*yy,z,r*(.75+.25*yy),.018,PI/2);
    colCirc(x,z,r*1.04,'planter');
  }
  function palm(x,z,h,r){
    const y=.56;pot(x,z,r,y,true);
    const top=v(x+.12,y+h,z+.09);
    pcvRod('wood',[x,y,z],[top.x,top.y,top.z],.065,8);
    for(let k=0;k<10;k++){
      const a=k*TAU/10+pcvRange(-.12,.12),len=pcvRange(1.15,1.65);
      const ca=Math.cos(a),sa=Math.sin(a);
      const pt=t=>v(top.x+ca*len*t,top.y+.54*Math.sin(t*PI)-.62*t*t,top.z+sa*len*t);
      for(let i=0;i<7;i++){let a=pt(i/7),b=pt((i+1)/7);pcvRod('wood',[a.x,a.y,a.z],[b.x,b.y,b.z],.009,4);}
      for(let j=1;j<=11;j++)for(const s of [-1,1]){
        const t=j/12,p=pt(t),l=.49*Math.sin(PI*t)**.55;
        leaf(p,v(p.x+ca*l*.62-sa*l*s,p.y-.12-l*.22,p.z+sa*l*.62+ca*l*s),.045,greens[(k+j)%greens.length],.17);
      }
    }
  }
  function fern(x,z,r,scale){
    const y=.36*scale;pot(x,z,r,y);
    for(let k=0;k<10;k++){
      const a=k*TAU/10+pcvRange(-.18,.18),L=pcvRange(.55,.93)*scale,ca=Math.cos(a),sa=Math.sin(a);
      for(let j=1;j<9;j++){
        const t=j/9,p=v(x+ca*L*t,y+.64*scale*Math.sin(t*PI*.85),z+sa*L*t);
        const l=.25*scale*Math.sin(PI*t);
        for(const s of [-1,1])leaf(p,v(p.x+ca*l*.55-sa*l*s,p.y-.045,p.z+sa*l*.55+ca*l*s),.034*scale,greens[(k+j)%5],.14);
      }
    }
  }
  function broad(x,z,r,s){
    const y=.42*s;pot(x,z,r,y,true);
    for(let k=0;k<12;k++){
      const a=k*TAU/12+pcvRange(-.18,.18),ca=Math.cos(a),sa=Math.sin(a),h=pcvRange(.42,.98)*s,len=pcvRange(.43,.81)*s;
      const start=v(x+ca*.15*s,y+h,z+sa*.15*s),tip=v(x+ca*len,y+h*.85,z+sa*len);
      pcvRod('wood',[x,y,z],[start.x,start.y,start.z],.009,4);
      leaf(start,tip,.16*s,greens[(k+2)%5],.24);
    }
  }
  function bloom(x,z,r,shade){
    const y=.42;pot(x,z,r,y,true);
    const colors=[new THREE.Color(shade),new THREE.Color(shade).multiplyScalar(.74),new THREE.Color(shade).lerp(new THREE.Color(0xffe6d1),.33)];
    for(let k=0;k<13;k++){
      const a=k*TAU/13,rr=pcvRange(.14,.37),xx=x+Math.cos(a)*rr,zz=z+Math.sin(a)*rr,hh=y+pcvRange(.26,.63);
      pcvRod('wood',[x,y,z],[xx,hh,zz],.008,4);
      for(const s of [-1,1])leaf(v(xx,hh-.17,zz),v(xx+Math.cos(a+s)*.33,hh-.22,zz+Math.sin(a+s)*.33),.085,greens[k%5]);
      for(let j=0;j<8;j++){
        const t=j*TAU/8,dx=Math.cos(t)*.078,dz=Math.sin(t)*.078;
        leaf(v(xx,hh,zz),v(xx+dx,hh+.045,zz+dz),.037,colors[j%3],.25);
      }
    }
  }
  for(const [x,z,h,r] of [[-5.1,-7.5,2.3,.51],[5.05,-6.9,2.8,.58],[-5.04,-.7,2.6,.55],[5.03,.1,2.25,.53],[-5.1,6.5,2.75,.57],[5.04,7.1,2.50,.54]])palm(x,z,h,r);
  for(const [x,z,r,s] of [[-4.9,-2.1,.38,1],[4.9,-4.6,.46,1.16],[-4.8,2.9,.5,1.2],[4.85,2.6,.39,1.1],[-4.8,8.25,.44,1.05],[4.8,-8.4,.39,1.05]])fern(x,z,r,s);
  for(const [x,z,r,c] of [[-4.0,-7.35,.36,0x9b8cbe],[4.25,-3.3,.34,0xca879b],[-4.5,1.3,.38,0xead8c5],[4.55,-1.6,.36,0xc68da6],[-4.25,5.1,.34,0xa89cc9],[4.3,8.4,.39,0xe6d9b5]])bloom(x,z,r,c);
  // Deepen the botanical border with broad-leaved aspidistras and low flowering pots.
  for(const [x,z,r,s] of [[-5.18,-8.95,.36,.93],[5.16,-5.62,.35,1],[5.15,-2.25,.36,1.10],[-5.19,4.25,.38,1.12],[5.18,5.85,.36,1],[-5.18,-6.25,.31,.85],[5.18,8.65,.33,.90]])broad(x,z,r,s);
  for(const [x,z,r,c] of [[-4.65,-1.35,.28,0xc7a8ba],[4.67,1.37,.28,0xe5c8a1],[-4.63,8.85,.28,0xbf9ac0],[4.17,-8.85,.27,0xe0d3b9]])bloom(x,z,r,c);
  // Trailing vines remain above head height along the eaves.
  for(const s of [-1,1])for(let k=0;k<4;k++){
    const z=-7.8+k*5.2;
    for(let i=0;i<12;i++){const y=4.35-i*.11,zz=z+.13*Math.sin(i*.62);const x=s*(5.72-.13*Math.sin(i*.45));
      leaf(v(x,y,zz),v(x-s*.19,y-.13,zz+(i%2?.18:-.18)),.075,greens[(i+k)%5]);}
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));scene.add(mesh);
}
function pcvOutside(){
  // Cheap dark garden: single-color low-poly silhouettes, no layered cutouts.
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),new THREE.MeshBasicMaterial({color:0x172526}));ground.rotation.x=-PI/2;ground.position.y=-.32;scene.add(ground);
  const canopy=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshBasicMaterial({color:0x172b29}),50);
  const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.14,.25,1,6),new THREE.MeshBasicMaterial({color:0x222b29}),20);
  for(let i=0;i<20;i++){
    const a=i*TAU/20+.1,dist=pcvRange(15,24),x=Math.cos(a)*dist,z=Math.sin(a)*dist,h=pcvRange(4,8);
    trunk.setMatrixAt(i,mtx(x,h/2-.3,z,0,0,0,1,h,1));
    for(let j=0;j<2;j++)canopy.setMatrixAt(i*2+j,mtx(x+j*.9,h+j*1.2,z,0,pcvRand()*PI,0,pcvRange(2,3.6),pcvRange(2.1,3.8),pcvRange(2,3.6)));
  }
  for(let i=40;i<50;i++){const a=i*TAU/10;canopy.setMatrixAt(i,mtx(Math.cos(a)*12,1.3,Math.sin(a)*13,0,0,0,2.1,1.6,2.0));}
  canopy.instanceMatrix.needsUpdate=true;trunk.instanceMatrix.needsUpdate=true;scene.add(canopy,trunk);
  const pts=[];let x=9,y=24,z=39;
  for(let i=0;i<10;i++){let xx=x+pcvRange(-1.5,1.5),yy=y-1.85;pts.push(x,y,z,xx,yy,z);if(i===2||i===5)pts.push(x,y,z,x+3,y-3,z);x=xx;y=yy;}
  const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
  PCV.bolt=new THREE.LineSegments(geom,new THREE.LineBasicMaterial({color:0xd0e3ff,transparent:true,opacity:0,depthWrite:false}));scene.add(PCV.bolt);
}
function pcvEnv(el,sd,dt){
  const U=SHU,t=ENV.time,night=sstep(4,-9,el),dim=ENV.tdn||0;
  const wet=clamp(ENV.rain,0,1);
  if(t>PCV.next&&wet>.6){PCV.strike=t;PCV.next=t+pcvRange(27,53);PCV.thunder=t+pcvRange(2.1,5.5);}
  const age=t-(PCV.strike===undefined?-100:PCV.strike),flash=age>=0&&age<.65?Math.exp(-age*8)*.64:0;
  PCV.flash=flash;U.uFlash.value=Math.max(U.uFlash.value,flash*.75);const light=ENV.sw.lanterns?(1-.30*dim):0;
  if(PCV.glass){PCV.glass.material.uniforms.uFlash.value=flash;PCV.glass.material.uniforms.uWet.value=wet;}
  if(PCV.bolt)PCV.bolt.material.opacity=flash;
  if(wet>.1)U.uCloud.value=Math.max(U.uCloud.value,.98*wet);
  renderer.toneMappingExposure=(.89+.52*night)*(1-.10*dim);
  hemi.color.setRGB(.49+flash*.32,.56+flash*.32,.72+flash*.28);hemi.intensity=.62+.60*flash;
  U.uAmbCol.value.copy(hemi.color).multiplyScalar(hemi.intensity*.88);
  sunLight.intensity*=.15;
  for(const p of PLIGHTS)p.L.intensity=p.mult*light;
  PCV.m.lamp.emissiveIntensity=light*1.75;
  U.uLightOn.value.set(0,light,0,0);
}
function pcvSound(c,loop){
  function layer(buffer,type,hz,q){
    const f=c.createBiquadFilter(),g=c.createGain();f.type=type;f.frequency.value=hz;f.Q.value=q;g.gain.value=0;
    loop(buffer).connect(f);f.connect(g);g.connect(SND.amb);return g.gain;
  }
  PCV.audio={c,roof:layer(SND.noise,'bandpass',1900,.65),rain:layer(SND.pink,'lowpass',720,.65),wind:layer(SND.pink,'bandpass',230,.9),rumble:layer(SND.pink,'lowpass',100,.8)};
}
function pcvSoundUpdate(t){
  const a=PCV.audio;if(!a)return;const gust=.78+.15*Math.sin(t*.41)+.07*Math.sin(t*1.27);
  const wet=clamp(ENV.rain,0,1);SND.rainG.gain.setTargetAtTime(.045*wet,t,.3);a.roof.setTargetAtTime(.10*gust*wet,t,.4);a.rain.setTargetAtTime(.13*gust*wet,t,.5);a.wind.setTargetAtTime(.055*gust*wet,t,.7);
  if(PCV.thunder>=0&&ENV.time>=PCV.thunder){PCV.thunder=-1;a.rumble.cancelScheduledValues(t);a.rumble.setValueAtTime(.001,t);a.rumble.linearRampToValueAtTime(.22,t+.55);a.rumble.exponentialRampToValueAtTime(.025,t+3.6);a.rumble.exponentialRampToValueAtTime(.001,t+7);}
}
function pcvSpots(){return [
  {id:'pcv-entrance',name:'The Palm Court',cap:'An English country estate, 1895. Rain patters against the vaulted glass.',p:[0,-7.3],look:[0,3.2,7.8]},
  {id:'pcv-tea',name:'Tea by the glass',cap:'A wicker settee, an unfinished book and a cup of tea while the storm passes.',p:[-4.65,-4.3],y:1.22,look:[1.3,2.6,5.4],seat:true,walk:[-3.75,-3.4],cut:true},
  {id:'pcv-roof',name:'Under the vault',cap:'Look up to see the rain running over the curved iron ribs.',p:[0,0],look:[0,6.8,3]},
  {id:'pcv-read',name:'The reading corner',cap:'Warm lantern light and the low roll of distant thunder.',p:[4.55,4.6],y:1.22,look:[-2.5,2,-5],seat:true,walk:[3.65,5.4],cut:true},
  {id:'pcv-doors',name:'The garden doors',cap:'The estate garden disappears into the rain beyond the closed doors.',p:[0,7.55],look:[0,2.2,15]}
];}
function pcvPlan(){const [cv,g]=kitCv((PLAN.x1-PLAN.x0)*PLAN.ppm,(PLAN.z1-PLAN.z0)*PLAN.ppm);g.fillStyle='#354940';g.fillRect(0,0,cv.width,cv.height);g.scale(PLAN.ppm,PLAN.ppm);g.translate(-PLAN.x0,-PLAN.z0);g.fillStyle='#b6ac98';g.fillRect(-6,-9.6,12,19.2);g.fillStyle='#4f6550';for(const r of COLL.circ){g.beginPath();g.arc(r.x,r.z,r.r,0,TAU);g.fill();}g.fillStyle='#8c6a49';for(const r of COLL.rect){g.save();g.translate(r.x,r.z);g.rotate(-r.rot);g.fillRect(-r.hw,-r.hd,r.hw*2,r.hd*2);g.restore();}PLAN.img=cv;return cv;}
function pcvStart(){
  setMode('walk');const s=pcvSpots()[0];WALK.x=s.p[0];WALK.z=s.p[1];WALK.y=1.6;[WALK.yaw,WALK.pitch]=yawPitchOf(poseOf(s).q);WALK.seat=null;TOUR.i=0;
  ENV.sunset=null;ENV.hour=20.8;ENV.rate=0;if(typeof uiTime==='function')uiTime();
}
defineLoc({
  id: 'conservatory', name: 'The Palm Court', short: 'A Victorian conservatory in a thunderstorm', brand: 'The Palm Court', title: 'The Palm Court · 1895',
  blurb: 'A private Victorian glasshouse during a summer thunderstorm. Wander beneath the soaring ivory ironwork, past palms, ferns and flowers, or settle into a wicker settee with tea as rain runs down the glass and thunder rolls across the estate.',
  lat:51.2,lon:-.6,tz:1,bearing:180,doy:223,startHour:20.8,morningHour:9,weather:'rain',exposure:1,quiet:true,
  site:{x0:-6.2,z0:-9.8,x1:6.2,z1:9.8},nav:{x0:-6.2,z0:-9.8,res:.10,nx:124,nz:196,R:.24},plan:{x0:-6.5,z0:-10,x1:6.5,z1:10},
  spotIds: ['pcv-entrance','pcv-tea','pcv-roof','pcv-read','pcv-doors'],
  surfaceY:()=>0,walkable:(x,z)=>Math.abs(x)<5.74&&Math.abs(z)<9.27,
  stages:[['Polishing the ironwork',5,()=>{genWaterNormal();genWoodFine();genStucco();genFabric();genFoliage();genBark();genLabels();makeMaterials();pcvMat();}],
    ['Raising the glasshouse',9,pcvShell],['Arranging the drawing room',6,pcvFurniture],['Planting the palm court',8,pcvPlants],['Gathering the storm',4,pcvOutside]],
  start:pcvStart,spots:pcvSpots,tourDwell:20,seats:()=>[{id:'main',label:'Tea by the glass',spot:'pcv-tea'},{id:'reading',label:'The reading corner',spot:'pcv-read'}],
  walkHint:'Drag to look up at the glass roof, tap the floor to wander, or tap a lantern to dim the lights.',
  turnDown:{el0:-4,el1:-9,msg:'The lanterns soften as night settles over the glasshouse.'},
  groupNames:{string:'Roof lights',lanterns:'Lanterns',barlamps:'Reading lights'},
  music:'none',ambience:'conservatory',soundInit:pcvSound,soundUpdate:pcvSoundUpdate,
  plights:[['pcvTea',6,1,.92,0xffbd79],['pcvRead',6,1,.78,0xffbd79]],
  envPost:pcvEnv,qaKeys:[['entrance',[0,-7.3]],['centre',[0,0]],['doors',[0,7.55]],['tea',[-3.75,-3.4]],['read',[3.65,5.4]]],
  qaWalk:[0,-7.3],rainCover:()=>[-6,-9.6,6,9.6,7.5],planImage:pcvPlan,sceneEnv:false,shadowR:12,lightsEl:6,recenterYaw:0,
  timeChips:[['now','As it is'],['afternoon','Stormy afternoon'],['dusk','Storm at dusk'],['night','Midnight storm']],
  timeMap:{afternoon:15.5,dusk:20.8,night:23.5},xrTimes:()=>[['Stormy afternoon',15.5],['Storm at dusk',20.8],['Midnight storm',23.5]]
});
