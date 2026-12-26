// 262 • Furnishings. Measurements in metres. The tea glass and the breakfast pieces
// are turned in profile so they still hold up at a seated distance on the headset.
function gvFanus(x,y,z,s,grp,key) {
  function turn(m,a){gvTurn(m,x,y,z,a.map(([r,h])=>[r*s,h*s]),12);}
  turn('Brass',[[0,0],[.145,0],[.15,.025],[.12,.05],[.138,.08],[.14,.095],[0,.095]]);
  turn('Glow'+grp,[[0,.087],[.114,.09],[.127,.18],[.114,.328],[0,.339]]);
  turn('Brass',[[0,.328],[.143,.328],[.143,.35],[.105,.368],[.079,.41],[.039,.436],[.018,.473],[0,.482]]);
  for(let i=0;i<8;i++){
    const a=TAU*i/8;
    const P=(j,h)=>[x+.135*s*Math.cos(j),y+h*s,z+.135*s*Math.sin(j)];
    gvRod('Brass',P(a,.085),P(a,.33),.006*s,5);
    gvRod('Brass',P(a,.085),P(a+PI/8,.155),.004*s,5);
    gvRod('Brass',P(a+PI/8,.155),P(a+PI/4,.085),.004*s,5);
  }
  gvRing('Brass',x,y+s*.51,z,.039*s,.006*s,0,.24);
  if(key)PL[key]=[x,y+.28*s,z];
  halo(x,y+s*.21,z,.54*s,[1,.65,.3],grp); pool(x,z,1.52*s,grp===3?.24:.42,grp===0?0:1);
  hitBox('Lantern',x,y+.24*s,z,s*.3,s*.54,s*.3,grp===0?'string':grp===1?'lanterns':'barlamps');
}
function gvPlant(x,y,z,r,h,kind){
  const u=h*.9;
  gvTurn('Pot',x,y,z,[[0,0],[r*.64,0],[r*.97,u*.7],[r*.94,u*.84],[r,u*.91],[r,u],[r*.87,u],[r*.81,.82*u],[0,.82*u]],18);
  gvCyl('Ash',x,y+u*.88,z,r*.875,r*.87,.03,18);
  gvRing('Blue',x,y+u*.68,z,r*.977,r*.033);
  const large=kind==='olive'||kind==='citrus';
  kitShrub(SB,x,y+u*.87,z,{kind,h:r*(large?5.5:2.06),r:r*(large?2.36:1.26),n:large?345:78,stems:17,fruit:8,lemon:true,col:'red'});
  if(y<.1) colCirc(x,z,r*1.08,'gv pot');
}
// Round 3 depth report identified an almost parallel pair in the west
// lavender at (-3.91,.39,-.73). Inspect actual source triangles before
// moving anything, and keep the entire source piece (and its bake indices)
// intact. No extra geometry, RNG calls, or changes to the shared plant kit.
function gvLavenderDepth(pieces, centre) {
  const V=THREE.Vector3, triangles=[];
  for(const g of pieces){
    const p=g.attributes.position, idx=g.index;
    if(!idx)continue;
    for(let i=0;i<idx.count;i+=3){
      const v=[0,1,2].map(k=>new V().fromBufferAttribute(p,idx.getX(i+k)));
      const c=v[0].clone().add(v[1]).add(v[2]).multiplyScalar(1/3);
      if(c.distanceTo(centre)>.10)continue;
      const n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0]));
      if(n.lengthSq()<4e-10)continue;
      triangles.push({g,v,c,n:n.normalize()});
    }
  }
  // Actual projected triangle overlap, not just overlapping bounding boxes.
  function area(a,b){
    const u=a.v[1].clone().sub(a.v[0]).normalize(), w=a.n.clone().cross(u);
    const project=t=>t.v.map(v=>[v.dot(u),v.dot(w)]);
    let p=project(b); const q=project(a);
    const side=(x,y,z)=>(y[0]-x[0])*(z[1]-x[1])-(y[1]-x[1])*(z[0]-x[0]);
    const sign=Math.sign(side(q[0],q[1],q[2]));
    for(let k=0;k<3&&p.length;k++){
      const x=q[k],y=q[(k+1)%3],out=[];
      for(let i=0;i<p.length;i++){
        const a=p[i],b=p[(i+1)%p.length],da=sign*side(x,y,a),db=sign*side(x,y,b);
        if(da>=0)out.push(a);
        if((da>=0)!==(db>=0)){const t=da/(da-db);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);}
      }p=out;
    }
    return Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0];},0))*.5;
  }
  let best=null;
  for(let i=0;i<triangles.length;i++)for(let j=i+1;j<triangles.length;j++){
    const a=triangles[i],b=triangles[j];
    if(a.g===b.g||a.c.distanceTo(b.c)>.055||Math.abs(a.n.dot(b.n))<.9995)continue;
    const d=b.v[0].clone().sub(a.v[0]).dot(a.n), sep=Math.abs(d);
    if(sep<.0022||sep>.0032||area(a,b)<.00004)continue;
    const score=a.c.clone().add(b.c).multiplyScalar(.5).distanceTo(centre);
    if(!best||score<best.score)best={a,b,d,score};
  }
  if(!best)return 0;
  const {a,b,d}=best, shift=a.n.clone().multiplyScalar(Math.sign(d)*.00125);
  b.g.translate(shift.x,shift.y,shift.z);
  return 1;
}
function gvBench(x,z,len,ry) {
  const B=kitP(SB,x,0,z,ry);
  B(boxG(len,.24,.89),MATS.gvWood,0,.139,0);
  B(boxG(len-.05,.084,.032),MATS.gvCarving,0,.162,.452);
  B(gvUV(roundBoxG(len,.155,.923,.065,3)),MATS.gvWine,0,.331,0);
  B(gvUV(roundBoxG(len,.54,.145,.05,3)),MATS.gvStripe,0,.572,-.39,.065);
  const R=mulberry32(452),n=Math.floor(len/.55);
  for(let i=0;i<n;i++){
    const k=(i+.5)/n*len-len*.5, m=['Kilim','Damask','Stripe','Wine','Rug','Silk','Kilim'][i%7],h=.46+R()*.115;
    const g=kitPillowG(len/n+.015,h,.226),p=g.attributes.position,u=g.attributes.uv;
    for(let j=0;j<p.count;j++)u.setXY(j,p.getX(j),p.getY(j));
    g.userData.metric=true;
    B(g,MATS['gv'+m],k,.401+h*.48,-.206,-.16,R()*.24-.12,R()*.18-.09);
  }
}
function gvTerrace(){
  gvRug('Rug',-1.94,.008,-3.15,3.98,3.13,.027);
  gvRug('Kilim',-2.37,.039,-1.23,3.05,1.43,-.068);
  gvBench(-1.997,-2.36,3.63,PI);
  gvBench(-4.419,-2.89,3.12,PI/2);
  colRect(-1.997,-2.096,1.833,.193,0,'divan back');
  colRect(-4.42,-2.89,.44,1.58,0,'west cushions');
  for(const x of [-3.32,-.61])gvPillow(x<-3?'Silk':'Kilim',x,.663,-2.59,.61,.5,.24,.25,x<-3?.32:-.32,.19);
  gvPillow('Stripe',-3.99,.613,-4.05,.48,.405,.222,-.23,-1.6,.15);
  gvPillow('Kilim',-3.88,.18,-4.68,.78,.56,.27,-PI/2,.27,0);
  gvFanus(-3.13,.046,-4.14,1.32,1,'gvTea'); gvFanus(-2.87,.046,-4.33,.75,1);
  gvFanus(.035,.005,-4.94,.95,1); gvFanus(4.09,.025,-.685,1.22,1);
  gvPlant(-4.56,0,-.66,.35,.57,'olive'); gvPlant(-3.93,0,-.72,.19,.28,'lavender');
  gvPlant(-4.52,0,-4.81,.245,.37,'geranium'); gvPlant(1.46,0,-4.77,.27,.39,'lavender');
  gvPlant(4.58,0,-.65,.257,.41,'citrus');
  for(const x of [-3.535,-2.85,3.61])gvPlant(x,.608,.028,.141,.217,x>0?'rosemary':'geranium');
  gvPlant(-.43,0,-4.94,.147,.206,'rosemary');
  const leaves=SB.b.get(MATS.kitLeafV);
  if(leaves)GV.lavenderDepthFix=gvLavenderDepth(leaves.list,new THREE.Vector3(-3.91,.39,-.73));
  // A throw falls over the left end of the divan, three waves across the wool.
  const path=[[.045,-2.98],[.11,-2.86],[.374,-2.817],[.419,-2.743],[.462,-2.649],[.472,-2.545]];
  const g=new THREE.PlaneGeometry(1,1,16,path.length-1),p=g.attributes.position;
  for(let j=0;j<path.length;j++)for(let i=0;i<=16;i++){
    const [y,z]=path[j],a=Math.sin(i*1.28+j*.21);
    p.setXYZ(j*17+i,-.97+i*.042,y+.017*a,z+.022*a);
  }
  g.computeVertexNormals(); const m=MATS.gvStripe; m.side=THREE.DoubleSide; SB.add(g,m);
}
function gvSaucer(x,y,z,r,m){
  gvTurn(m||'Dish',x,y,z,[[0,0],[r*.72,.001],[r,.019],[r,.023],[r*.92,.023],[r*.72,.01],[0,.01]],26);
  gvRing('Brass',x,y+.023,z,r*.939,.0024);
}
function gvTea(x,y,z){
  gvSaucer(x,y,z,.076,'Blue');
  gvTurn('Glass',x,y+.01,z,[[0,0],[.024,.001],[.032,.014],[.031,.028],[.023,.054],[.023,.073],[.032,.103],[.030,.103],[.02,.072],[.02,.054],[.028,.02],[0,.009]],32);
  gvTurn('Tea',x,y+.01,z,[[0,.006],[.023,.008],[.029,.018],[.027,.03],[.0208,.055],[.021,.075],[.025,.086],[0,.086]],32);
  gvRing('Brass',x,y+.113,z,.031,.0014);
  gvRod('Brass',[x+.05,y+.028,z-.049],[x+.038,y+.04,z+.077],.0025);
  gvBall('Brass',x+.051,y+.027,z-.042,.01,.0025,.018);
  GV.steam.push(kitSteam([x,y+.107,z],{w:.078,h:.222}));
}
function gvBreakfast(){
  const x=-1.62,z=-3.596,y=.666;
  gvRound('Wood',x,y-.041,z,1.52,.082,.86,.036);
  gvBox('Carving',x,y-.135,z,1.39,.115,.738);
  for(const s of [-1,1]) for(const q of [-1,1]){
    const a=x+.617*s,b=z+.303*q;
    gvTurn('Wood',a,.028,b,[[.036,0],[.059,.028],[.037,.09],[.041,.168],[.069,.249],[.043,.31],[.071,.411],[.069,.505]],12);
    gvCyl('Brass',a,.144,b,.042,.044,.026,14);
  }
  colRect(x,z,.766,.432,0,'breakfast');aoBlob(x,z,.97,.56,.41);
  gvBox('Kilim',x-.34,y+.003,z,.49,.006,.858);
  gvSaucer(x-.26,y+.007,z+.029,.30,'Tray');
  gvSaucer(x-.32,y+.025,z,.18);
  // A ring of sesame simit, with two helical ridges from the twisted dough.
  const R=mulberry32(207);
  for(let j=0;j<2;j++){
    const pts=[];
    for(let i=0;i<96;i++){
      const a=i/96*TAU,q=a*9+PI*j,r=.104+Math.cos(q)*.012;
      pts.push(new THREE.Vector3(Math.cos(a)*r,.012*Math.sin(q),Math.sin(a)*r));
    }
    const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),96,.021,7,true);
    gvAdd(g,'Food',x-.32,y+.073,z,0,0,0,{color:col(j?0xbb6325:0xb86a2e)});
  }
  const seeds=new THREE.IcosahedronGeometry(1,0);seeds.scale(.003,.0015,.0021);
  for(let i=0;i<185;i++){
    const a=R()*TAU,d=(R()-.5)*.032,r=.104+d,q=a*9;
    const h=.012*Math.abs(Math.sin(q))+Math.sqrt(.000441-Math.pow(d-Math.sign(Math.sin(q))*Math.cos(q)*.012,2)*.53);
    if(isFinite(h))gvAdd(seeds,'Flour',x-.32+Math.cos(a)*r,y+.074+h,z+Math.sin(a)*r,0,R()*PI);
  }
  gvTea(x+.073,y,z+.2);
  gvSaucer(x+.36,y,z+.116,.165);
  for(let j=0;j<6;j++){
    const a=j*TAU/6, X=x+.36+.083*Math.cos(a),Z=z+.116+.079*Math.sin(a);
    gvBall('Food',X,y+.051,Z,.038,.041,.039,j%2?0x56293c:0x857347);
    gvBall('Food',X,y+.081,Z,.027,.009,.027,0xf5d58c);
    gvBall('Food',X,y+.087,Z,.024,.005,.023,0xd63e36);
    for(let k=0;k<6;k++)gvBall('Flour',X+R()*.028-.014,y+.092,Z+R()*.027-.013,.0013,.001,.0016,null,5);
  }
  for(const [a,b,k] of [[.056,-.052,'honey'],[.205,-.223,'olive'],[.52,-.217,'jam']]){
    gvTurn('Blue',x+a,y,z+b,[[0,0],[.06,0],[.092,.06],[.088,.065],[.081,.061],[.055,.019],[0,.019]]);
    gvRing('Brass',x+a,y+.063,z+b,.089,.003);
    if(k==='olive'){
      for(let j=0;j<18;j++)gvBall('Food',x+a+.056*Math.cos(j*2.7),y+.041+(j%3)*.016,z+b+.046*Math.sin(j*2.7),.018,.018,.023,j%3?0x6a6b30:0x281b1a,8);
    }else{
      gvCyl(k==='jam'?'WineGlaze':'Honey',x+a,y+.042,z+b,.079,.062,.032);
      if(k==='honey'){
        gvRod('Wood',[x+a,y+.071,z+b],[x+a+.028,y+.094,z+b-.168],.005);
        for(let i=0;i<5;i++)gvBall('Flour',x+a,y+.068,z+b-i*.008,.018,.016,.005);
      }
    }
  }
  // Twin Turkish tea kettles, with hinged finial, two handles and curved spouts.
  for(const [base,s] of [[0,1],[.168,.74]]){
    const a=x-.59,b=z-.214,Y=y+base;
    gvTurn('Copper',a,Y,b,[[0,0],[.082,0],[.104,.044],[.108,.091],[.088,.142],[.077,.168],[0,.168]].map(([r,h])=>[r*s,h*s]));
    gvRing('Iron',a-.109*s,Y+.093*s,b,.063*s,.009*s,0,0);
    const pts=[[.064,.049],[.122,.087],[.148,.154],[.178,.167]].map(([dx,h])=>new THREE.Vector3(dx*s,h*s,0));
    gvAdd(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),13,.014*s,9,false),'Brass',a,Y,b);
    gvRing('Brass',a,Y+.154*s,b,.086*s,.004);
  }
  gvBall('Brass',x-.59,y+.301,z-.214,.018,.019,.018);
  gvRound('Linen',x+.632,y+.016,z+.112,.14,.026,.325,.01,.04);
  gvRing('Brass',x+.627,y+.024,z+.11,.076,.008,0,0,.26);
  // A few crumbs on the runner.
  for(let i=0;i<16;i++)gvAdd(seeds,'Flour',x-.29+R()*.24,y+.011,z+.29+R()*.079);
}

// The fireplace sits in a hood against the left-hand wall. The opening faces the
// centre of the room. A thin copper fender holds the logs clear of the stone.
function gvHearth(){
  const X=-4.06,Z=2.92;
  gvBox('Stone',X,.091,Z,1.18,.182,2.1);
  gvBox('Ash',X-.368,.708,Z,.224,1.04,1.65);
  for(const s of [-1,1]){
    gvBox('Tuff',X,.669,Z+s*.805,.977,.972,.306);
    gvBox('Stone',X+.06,1.128,Z+s*.802,1.02,.16,.385);
    gvBox('Brass',X+.041,1.045,Z+s*.806,1.014,.055,.339);
  }
  gvBox('Stone',X,1.274,Z,1.164,.147,2.119);
  gvBox('Carving',X-.047,1.416,Z,1.051,.15,1.946);
  gvBox('Stone',X-.225,2.025,Z,.637,1.11,1.51);
  gvBox('Teal',X+.107,1.912,Z,.053,.68,.99);
  gvBox('Brass',X+.076,2.273,Z,.118,.043,1.11);
  gvBox('Coals',X+.054,.205,Z,.58,.057,1.223);
  for(let i=0;i<5;i++){
    const a=Z+(i-2)*.153;
    gvRod('Ash',[X-.19,.28,a],[X+.293,.268,a+.151],.057,11);
  }
  gvRod('Brass',[X+.517,.385,Z-.65],[X+.517,.385,Z+.65],.021);
  for(let i=-5;i<=5;i++)gvRod('Iron',[X+.519,.18,Z+i*.119],[X+.519,.385,Z+i*.119],.009);
  GV.fire=kitFire([X+.13,.273,Z],{flames:[[-.02,-.25,.36,.57,.07],[.054,-.08,.42,.71,.31],[.045,.14,.51,.63,.52],[.03,.31,.32,.49,.79],[.13,.025,.45,.4,.9]],
    light:{pos:[X+.61,.59,Z],range:5.1,intensity:1.55,color:0xff7c35},sparkTop:1.13});
  hitBox('Stoke the fire',X+.49,.66,Z,.28,1.05,1.49,'gvStoke');
  colRect(-4,2.92,.55,1.06,0,'hearth'); aoBlob(-4,2.92,.77,1.32,.42);
  gvFanus(-3.728,1.35,2.187,.61,3);
  gvFanus(-3.735,1.35,3.682,.715,3);
}
function gvSuite(){
  gvRug('Rug',.11,.005,3.95,4.32,3.82,.015);
  gvRug('Kilim',-2.939,.008,2.94,.917,2.24,-.026);
  gvRug('Stripe',3.09,.008,3.23,1.34,.83,.035);
  // Raised bed, sculpted cedar headboard with a framed kilim above and flanking lamps.
  gvBox('Wood',0,.256,4.831,2.21,.34,2.315);
  for(const x of [-.984,.984])for(const z of [3.781,5.84])gvCyl('Brass',x,.115,z,.054,.072,.16,10);
  gvRound('Linen',0,.51,4.806,2.238,.22,2.335,.079);
  gvBox('Carving',0,.88,6.021,2.562,1.623,.179);
  gvRound('Wine',0,1.16,5.888,2.317,.839,.133,.066);
  gvBox('Brass',0,1.64,5.897,2.432,.027,.039);
  for(const x of [-1.245,1.245]){
    gvCyl('Wood',x,.883,5.943,.061,.084,1.754);
    gvBall('Brass',x,1.824,5.943,.087,.108,.087);
  }
  gvBox('Wood',0,2.543,6.085,2.235,1.262,.088);
  gvBox('Brass',0,2.543,6.029,2.131,1.171,.036);
  gvAdd(planeUV(2.08,1.094,[0,0,1,1]),'Kilim',0,2.543,5.998,0,PI);
  gvRound('Linen',0,.65,4.62,2.328,.148,2.084,.071);
  gvRound('Stripe',0,.739,4.014,2.36,.05,.704,.023);
  for(const s of [-1,1]){
    gvPillow('Linen',s*.553,1.05,5.55,1.126,.70,.272,.256,-s*.105,0);
    gvPillow('Silk',s*.461,.964,5.226,.908,.529,.242,.34,-s*.071,s*.028);
    gvPillow('Stripe',s*.811,.87,5.038,.458,.391,.212,.31,-s*.138,-s*.051);
    gvRound('Stripe',s*1.153,.519,4.011,.052,.455,.702,.025);
    gvBox('Wood',s*1.737,.36,5.542,.705,.641,.636);
    gvBox('Stone',s*1.737,.7,5.542,.771,.055,.695);
    for(const dy of [.276,.534]){
      gvBox('Carving',s*1.737,dy,5.214,.65,.228,.043);
      gvBall('Brass',s*1.737,dy,5.171,.029,.028,.029);
    }
    kitLamp(SB,s*1.754,.731,5.589,s<0?'gvLampL':'gvLampR',3,1.17,{base:MATS.gvBlue,shade:MATS.gvGlow3,trim:MATS.gvBrass});
    // The kit lamp's decorative pool was overpowering the daylight bounce.
    POOLS[POOLS.length-1].str*=.52;
    colRect(s*1.737,5.548,.39,.353,0,'bedside');
  }
  PL.gvSide=[0,1.53,5.21];
  // The quilt is folded by the evening turn-down, without a new material or light.
  const g=gvUV(roundBoxG(2.271,.109,.339,.052,4));
  GV.fold=new THREE.Mesh(g,MATS.gvLinen);GV.fold.name='gv_quilt_fold';GV.fold.userData.bakeMe=false;
  GV.fold.position.set(0,.761,4.677);scene.add(GV.fold);
  gvBox('Wine',-1.771,.752,5.347,.21,.045,.147,.13);
  gvBox('Cream',-1.771,.754,5.344,.203,.033,.15,.13);
  colRect(.02,4.195,1.15,.59,0,'quilt'); colRect(.02,5.715,1.15,.342,0,'bed pillows');
  for(const s of [-1,1])colRect(s*1.086,5.056,.092,.535,0,'bed edge');
  aoBlob(0,4.824,1.47,1.34,.56);
  gvHearth();
  // A freestanding copper bath, rolled lip, two taps and a pile of striped towels.
  const X=3.532,Z=4.96;
  gvTurn('Copper',X,.012,Z,[[0,.039],[.337,.039],[.384,.104],[.49,.382],[.554,.627],[.576,.676],[.561,.693],[.527,.681],[.505,.612],[.433,.378],[.328,.112],[0,.112]],46,1.752);
  gvRing('Brass',X,.695,Z,.57,.014,PI/2,0,1.753);
  gvCyl('Iron',X,.132,Z,.056,.056,.036);
  for(const s of [-1,1]){
    gvCyl('Brass',4.246,.44,Z+.16*s,.026,.037,.89);
    gvRod('Brass',[4.19,.82,Z+.16*s],[4.305,.82,Z+.16*s],.016);
    gvBall('Dish',4.24,.911,Z+.16*s,.049,.043,.049);
  }
  gvRod('Brass',[4.246,.742,Z-.16],[4.246,.742,Z+.16],.029);
  const pts=[[4.24,.748],[4.24,1.05],[4.114,1.117],[3.95,1.042],[3.927,.979]].map(([x,y])=>new THREE.Vector3(x,y,Z));
  gvAdd(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),23,.029,10,false),'Brass',0,0,0);
  colRect(3.64,4.96,.79,1.038,0,'copper bath');aoBlob(X,Z,.66,1.117,.42);
  gvCyl('Wood',2.509,.243,5.413,.18,.196,.48);
  for(let i=0;i<3;i++)gvRound(i===1?'Stripe':'Linen',2.509,.528+i*.084,5.413,.376,.085,.319,.035,i*.113);
  colCirc(2.51,5.413,.218,'towel stool');
  gvPlant(4.09,0,2.783,.304,.479,'olive');
  for(const x of [-2.96,2.96]){
    gvBox('Stone',x,.232,.846,1.987,.474,.771);
    gvRound('Kilim',x,.55,.872,1.99,.16,.841,.069);
    for(const s of [-1,1])gvPillow(s<0?'Silk':'Wine',x+s*.775,.84,.83,.582,.473,.256,-.23,-s*PI/2,-.057);
    colRect(x,1.264,1,.053,0,'window bench');
    aoBlob(x,.93,1.108,.612,.33);
  }
  gvRod('Brass',[0,3.028,2.81],[0,4.09,2.81],.024);
  gvFanus(0,2.229,2.81,1.659,0,'gvCentre');
  gvFanus(-2.87,.61,.364,.786,3);
  gvPlant(-4.077,0,5.543,.359,.553,'citrus');
  gvTurn('Blue',-3.89,.01,4.882,[[0,0],[.159,0],[.253,.355],[.214,.535],[.113,.639],[.128,.768],[.103,.768],[.088,.58],[0,.29]]);
  colCirc(-3.89,4.882,.269,'vase');
}
function gvPool(){
  const x=3.28,z=-3.21;
  // Separate the base, side and end underside planes without moving
  // the exposed top edges (all changed vertices within 2 mm).
  gvBox('Teal',x,.066,z,2.878,.095,3.266);
  for(const s of [-1,1]){
    gvBox('Teal',x+1.328*s,.278,z,.192,.511,3.199);
    gvBox('Stone',x+1.328*s,.556,z,.247,.067,3.28);
    gvBox('Teal',x,.277,z+s*1.507,2.479,.500,.207);
    gvBox('Stone',x,.554,z+s*1.507,2.392,.063,.261);
  }
  gvBox('Stone',x,.137,-1.367,1.134,.264,.436);
  gvBox('Teal',x,.192,-2.36,2.451,.193,1.022);
  gvFanus(2.022,.593,-4.718,.856,1,'gvBath');
  gvRound('Linen',4.57,.651,-2.37,.204,.123,.662,.043);
  gvRound('Stripe',4.57,.743,-2.37,.188,.081,.651,.036);
  GV.steam.push(kitSteam([2.57,.464,-4.04],{w:.416,h:.472}),kitSteam([3.81,.464,-3.45],{w:.317,h:.387}));
  for(const p of GV.steam.slice(1))p.mat.uniforms.uL.value.setRGB(.37,.424,.47);
  colRect(x,-3.95,1.456,.914,0,'pool north'); colRect(x,-1.636,1.461,.21,0,'pool south');
  for(const s of [-1,1])colRect(x+s*1.335,z,.117,1.586,0,'pool edge');
  const g=planeM(2.48,2.831);g.rotateX(-PI/2);
  const m=new THREE.ShaderMaterial({name:'gvWater',uniforms:Object.assign({uLamp:{value:0}},SHU),transparent:true,depthWrite:false,
    vertexShader:'varying vec3 vWorld; void main(){vec4 p=modelMatrix*vec4(position,1.);vWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`varying vec3 vWorld; uniform vec3 uSunDir, uSunCol, uAmbCol; uniform float uTime, uLamp;
      void main(){
        vec2 uv=vWorld.xz; float t=uTime;
        vec2 n=vec2(sin(dot(uv,vec2(10.4,6.1))+t*.81),cos(dot(uv,vec2(-4.8,12.7))-t*.67))*.046;
        n+=vec2(cos(dot(uv,vec2(17.2,-8.3))-t*.57),sin(dot(uv,vec2(7.7,15.2))+t*.72))*.021;
        vec3 N=normalize(vec3(n.x,1.,n.y)),V=normalize(cameraPosition-vWorld);
        vec3 R=reflect(-V,N);float fres=.10+.88*pow(1.-clamp(dot(N,V),0.,1.),4.5);
        vec3 sky=mix(vec3(.64,.39,.29),vec3(.39,.66,.92),clamp(R.y,0.,1.))*(.056+uAmbCol);
        float glint=pow(max(0.,dot(R,uSunDir)),76.);
        float l=pow(max(0.,dot(R,normalize(vec3(2.022,.84,-4.718)-vWorld))),65.);
        vec3 c=sky*fres+glint*uSunCol*.68+uLamp*l*vec3(1.35,.76,.32);
        c+=vec3(.027,.126,.153)*(.25+uAmbCol.g+.075*sin(dot(uv,vec2(16.7,8.1))+n.y*8.)*sin(dot(uv,vec2(-9.3,18.1))+n.x*8.));
        gl_FragColor=vec4(c,.64+.34*fres);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`});
  GV.water=new THREE.Mesh(g,m);GV.water.position.set(x,.47,z);GV.water.name='gvWater';GV.water.renderOrder=2;
  scene.add(GV.water);
}

// Keep these after the plants so geometry UUIDs cannot perturb their seeded positions.
function gvSaucers(){
  for(const x of [-3.535,-2.85,3.61]){
    // The sill surface is at .5925. Glazed saucers support the pot bases at .608.
    // Share the vertex-colour draw with the other small table objects.
    const dish=kitLathe([[0,0],[.094,0],[.122,.023],[.124,.033],[.114,.033],[.102,.0155],[0,.0155]],20,.78,.033);
    gvAdd(dish,'Food',x,.5925,.028,0,0,0,{color:col(0x9b4726)});
  }
}

// Add the inner silvery olive foliage as a separate, cheap 3-D batch. The
// existing crown, trunks and baked receiver topology stay exactly as supplied.
// Leaf locations lie inside the existing crown, so paths/colliders do not move.
function gvOliveFill(){
  const B=new Builder(), R=mulberry32(7713), mat=MATS.kitLeafV;
  for(const [x,z,r,potH] of [[-4.56,-.66,.35,.57],[4.09,2.783,.304,.479]]){
    const cr=r*2.36,y=potH*.9*.87,cy=y+r*5.5-cr*.95;
    for(let i=0;i<135;i++){
      const a=i*2.399963, v=(i+.5)/135, t=2*v-1, h=Math.sqrt(1-t*t), rr=cr*(.34+.42*Math.cbrt(R()));
      const q=[x+Math.cos(a)*h*rr,cy+t*rr*.7,z+Math.sin(a)*h*rr];
      const d=[Math.cos(a)+.35*Math.sin(i),.25+t*.75,Math.sin(a)+.34*Math.cos(i)];
      const m=kitHeadM(q,d,.064+R()*.017,R()*TAU).multiply(new THREE.Matrix4().makeScale(.55,1,1));
      B.add(kitColG(kitLeafG(2),m,[.23,.29,.17],[.48,.56,.40],0),mat);
    }
  }
  for(const o of B.build(scene,'gvOliveFill')){o.castShadow=false;o.userData.bakeMe=false;}
}
