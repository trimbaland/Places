// ===================== 130 THE PALM COURT, 1895 (rebuilt 30 Dec 2026) =====================
// Ollie: "very unfinished... way too bright... it should be candle lit... the glass is too clear, it should be foggy... quirky and more depth... perhaps even smaller."
// A plant collector's hothouse at night: 7.4 x 11.2 m under a 4.5 m vault, misted glass, dark old iron, candles everywhere. Metres; +z looks to the garden doors and the manor.
//   The glass is OPAQUE: it shows a blurred picture of the garden (PCV.out, a small cube captured from the middle of the room, mips = blur), clearer where drops have run,
//   milky at the edges, green in the corners, warm near a candle. So nothing outside is ever drawn through it, and there is no see-through layer. From the garden the same panes
//   show a blurred picture of the inside (PCV.inn). One pane by the reading chair has been wiped with a sleeve: there (and through the open doors) you see the real garden.
//   Candles: pcvCandle() adds wax, a flame (all flames are one instanced mesh) and a halo. Five point lights (all baked), each with its own flicker.
const PCX=3.7, PCZ=5.6, PCE=2.5, PCR=2.0;
const PCV={m:{},photo:{},glass:[],flames:[],lamps:[],flash:0,next:12,audio:null,thunder:-1,seed:1895,job:null,key:'',drip:[]};
function pcvRand(){PCV.seed=(Math.imul(1664525,PCV.seed)+1013904223)>>>0;return PCV.seed/4294967296;}
function pcvRange(a,b){return a+(b-a)*pcvRand();}
function pcvBox(m,x,y,z,w,h,d,rx=0,ry=0,rz=0){SB.add(boxG(w,h,d),PCV.m[m],mtx(x,y,z,rx,ry,rz));}
function pcvRB(w,h,d,r,seg){const g=roundBoxG(w,h,d,r,seg),uv=g.attributes.uv,P=g.attributes.position,N=g.attributes.normal;
 for(let i=0;i<uv.count;i++){const nx=Math.abs(N.getX(i)),ny=Math.abs(N.getY(i)),x=P.getX(i),y=P.getY(i),z=P.getZ(i);uv.setXY(i,nx>.5?z:x,ny>.5?z:y);}g.userData.metric=true;return g;}
function pcvRod(m,a,b,r=.025,n=6){addRod(SB,PCV.m[m],a,b,r,n);}
function pcvTurn(m,x,y,z,p,n=16){SB.add(latheG(p,n),PCV.m[m],mtx(x,y,z));}
function pcvRing(m,x,y,z,r,t,rx=0,ry=0){SB.add(new THREE.TorusGeometry(r,t,5,24),PCV.m[m],mtx(x,y,z,rx,ry,0));}
// A thin cast-iron plate w x h (centred, in the x-y plane) pierced with round holes [[x, r], ...] on its mid-line (v89).
function pcvPierced(w,h,holes){const S=new THREE.Shape();S.moveTo(-w/2,-h/2);S.lineTo(w/2,-h/2);S.lineTo(w/2,h/2);S.lineTo(-w/2,h/2);S.closePath();
  for(const [x,r] of holes){const H=new THREE.Path();H.absarc(x,0,r,0,TAU,true);S.holes.push(H);}
  const g=new THREE.ExtrudeGeometry(S,{depth:.018,bevelEnabled:false,curveSegments:10});g.translate(0,0,-.009);return g;}
// The spandrel between a roof strut (post head to the rib at x 3.7) and the rib above it, for side s, pierced with
// circles sized to the gap; in the arch's plane (x-y), centred on z = 0.
function pcvSpandrel(s){const x0=5.95,y0=4.25,x1=3.7,y1=pcvRoof(3.7)-.14,rib=x=>pcvRoof(x)-.05,S=new THREE.Shape(),N=14;
  S.moveTo(s*x0,y0);S.lineTo(s*x0,rib(5.95));for(let i=1;i<=N;i++){const x=x0+(x1-x0)*i/N;S.lineTo(s*x,rib(x));}S.lineTo(s*x1,y1);S.closePath();
  const ux=x1-x0,uy=y1-y0,ul=Math.hypot(ux,uy),nx=-uy/ul,ny=ux/ul;   // the chord's normal, towards the rib (up and outward)
  for(const t of [.30,.53,.74]){const cx=x0+ux*t,cy=y0+uy*t;let d=0;while(d<1.2&&cy+ny*d<rib(cx+nx*d))d+=.005;
    const r=Math.min(.17,d*.31);if(r<.035)continue;const H=new THREE.Path();H.absarc(s*(cx+nx*d/2),cy+ny*d/2,r,0,TAU,true);S.holes.push(H);}
  const g=new THREE.ExtrudeGeometry(S,{depth:.02,bevelEnabled:false,curveSegments:12});g.translate(0,0,-.01);return g;}
async function pcvPhotos(){
 const assets={...PCV_PHOTO,rattan:LIB_TEXP.rattan};
 await Promise.all(Object.entries(assets).map(async ([k,url])=>{const im=await kitImg(url);if(!im)throw Error('Palm Court photo '+k);const repeat=!['bigTree','willow','cypress','plane','aubusson'].includes(k);const tex=kitImgTex(im,repeat);if(repeat)tex.wrapT=THREE.RepeatWrapping;PCV.photo[k]={im,tex};}));
}
function pcvRod(m,a,b,r=.025,n=6){addRod(SB,PCV.m[m],a,b,r,n);}
function pcvTurn(m,x,y,z,p,n=16){SB.add(latheG(p,n),PCV.m[m],mtx(x,y,z));}
function pcvRing(m,x,y,z,r,t,rx=0,ry=0){SB.add(new THREE.TorusGeometry(r,t,5,24),PCV.m[m],mtx(x,y,z,rx,ry,0));}
function pcvPierced(w,h,holes){const S=new THREE.Shape();S.moveTo(-w/2,-h/2);S.lineTo(w/2,-h/2);S.lineTo(w/2,h/2);S.lineTo(-w/2,h/2);S.closePath();
  for(const [x,r] of holes){const H=new THREE.Path();H.absarc(x,0,r,0,TAU,true);S.holes.push(H);}
  const g=new THREE.ExtrudeGeometry(S,{depth:.018,bevelEnabled:false,curveSegments:10});g.translate(0,0,-.009);return g;}
function pcvRosette(){
  const N=1024,h=N/2,[cv,g]=kitCv(N,N);g.clearRect(0,0,N,N);
  const ring=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(h,h,r,0,TAU);g.fill();};
  ring(h,'#221e1b');ring(h*.95,'#c9ad7f');ring(h*.91,'#8f442b');ring(h*.86,'#d6bd8f');
  g.fillStyle='#34445a';for(let i=0;i<48;i++){const a=i*TAU/48;g.save();g.translate(h+Math.cos(a)*h*.78,h+Math.sin(a)*h*.78);g.rotate(a);g.fillRect(-h*.035,-h*.04,h*.07,h*.08);g.restore();}
  ring(h*.70,'#221e1b');ring(h*.67,'#9a4a2e');ring(h*.62,'#d6bd8f');
  for(const [r,c,rot] of [[h*.58,'#34445a',0],[h*.58,'#8f442b',Math.PI/8],[h*.36,'#d6bd8f',0]]){g.fillStyle=c;g.beginPath();for(let q=0;q<16;q++){const a=q*Math.PI/8+rot,rr=q%2?r*.42:r;g.lineTo(h+Math.cos(a)*rr,h+Math.sin(a)*rr);}g.closePath();g.fill();}
  ring(h*.14,'#221e1b');ring(h*.11,'#c9ad7f');ring(h*.05,'#8f442b');
  const t=canvasTex(cv);t.anisotropy=4;return t;
}
function pcvSeat(x,z,ry,w){
  const f=kitP(SB,x,0,z,ry),M=PCV.m;
  const B=(m,a,y,c,W,H,D)=>f(boxG(W,H,D),M[m],a,y,c);
  const R=(m,a,y,c,W,H,D,r=.045)=>f(pcvRB(W,H,D,r,2),M[m],a,y,c);
  // Each cane rail uses a local-space tube, transformed by the same kitP as the seat.
  function tube(m,pts,r=.022){const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));
    f(new THREE.TubeGeometry(curve,Math.max(8,pts.length*3),r,6,false),M[m],0,0,0);}
  R('weave',0,.37,0,w,.14,.68,.052);
  R('floral',0,.49,.02,w-.10,.17,.63,.06);
  // Preserve the established top of cushion (.575 m); separate upholstery from cane framing.
  tube('piping',[[-w/2+.07,.49,.29],[0,.49,.325],[w/2-.07,.49,.29]],.008);
  R('weave',0,.77,-.34,w,.61,.09,.038);
  R('floral',0,.79,-.273,w-.13,.47,.14,.056);
  tube('cane',[[-w/2+.045,.42,-.38],[-w/2+.035,.90,-.40],[-w*.28,1.10,-.37],[0,1.14,-.36],[w*.28,1.10,-.37],[w/2-.035,.90,-.40],[w/2-.045,.42,-.38]],.034);
  tube('caneDark',[[-w/2+.035,.43,-.39],[-w/2+.04,.88,-.41],[-w*.28,1.075,-.40],[0,1.11,-.40],[w*.28,1.075,-.40],[w/2-.04,.88,-.41],[w/2-.035,.43,-.39]],.011);
  for(const side of [-1,1]){
    const xx=side*(w/2-.055);
    for(const zz of [-.25,.25]){
      tube('cane',[[xx,.38,zz],[xx+side*.018,.18,zz],[xx+side*.045,.035,zz+.02]],.035);
      f(cylG(.040,.034,.035,10),M.caneDark,xx+side*.045,.023,zz+.02);
    }
    tube('cane',[[xx,.94,-.35],[xx,.78,-.16],[xx,.73,.10],[xx,.70,.30],[xx,.59,.34],[xx,.43,.30]],.038);
    tube('caneDark',[[xx,.70,-.29],[xx,.59,-.12],[xx,.53,.13],[xx,.44,.29]],.015);
    for(let k=0;k<6;k++){const zz=-.29+k*.10;tube('cane',[[xx,.44,zz],[xx+side*.024,.56,zz+.035],[xx,.69,zz]],.012);}
    tube('cane',[[xx,.33,-.30],[xx,.23,0],[xx,.33,.30]],.020);
  }
  if(w>1.2)for(const side of [-1,1]){
    const xx=side*(w/2-.27);R(side<0?'velvet':'velvetRose',xx,.73,-.125,.30,.31,.13,.062);
    tube('piping',[[xx-.13,.61,-.048],[xx-.14,.73,-.045],[xx-.12,.86,-.048]],.005);
  }
  colRect(x,z,w/2,.41,ry,'wicker seat');
}
function pcvCup(x,y,z){
 pcvTurn('china',x,y,z,[[0,0],[.08,0],[.084,.008],[.065,.013],[0,.014]],20);
 pcvTurn('ivory',x,y+.016,z,[[.034,0],[.05,.015],[.061,.073],[.058,.081],[.05,.075],[.031,.02]],24);
 pcvRing('gilt',x,y+.093,z,.058,.0035,PI/2);pcvRing('porcelainBlue',x,y+.071,z,.057,.004,PI/2);
 pcvRing('porcelainBlue',x,y+.012,z,.073,.003,PI/2);
 pcvRing('ivory',x+.064,y+.057,z,.030,.008);
 SB.add(new THREE.CircleGeometry(.048,20),PCV.m.tea,mtx(x,y+.081,z,-PI/2));
}
function pcvBook(x,y,z,ry=0,m='book'){
 pcvBox(m,x,y+.006,z,.22,.012,.16,0,ry);pcvBox('paper',x,y+.026,z,.205,.028,.147,0,ry);pcvBox(m,x,y+.047,z,.22,.012,.16,0,ry);
}
function pcvRoof(x){return PCE+PCR*Math.sqrt(Math.max(0,1-(x/PCX)**2));}
async function pcvPhotos(){
 const assets={...PCV_PHOTO,rattan:LIB_TEXP.rattan,bark:LIB_TEXP.bark};
 await Promise.all(Object.entries(assets).map(async ([k,url])=>{const im=await kitImg(url);if(!im)throw Error('Palm Court photo '+k);const repeat=k!=='aubusson';const tex=kitImgTex(im,repeat);if(repeat)tex.wrapT=THREE.RepeatWrapping;PCV.photo[k]={im,tex};}));
}
// ---------- drawn surfaces ----------
function pcvSeed(s){return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};}
// soft blotches that wrap round the tile's edges
function pcvBlots(g,N,rn,n,c,r0,r1,a){for(let i=0;i<n;i++){const x=rn()*N,y=rn()*N,r=r0+(r1-r0)*rn()*rn();for(const dx of [-N,0,N])for(const dy of [-N,0,N]){if(x+dx<-r||x+dx>N+r||y+dy<-r||y+dy>N+r)continue;const q=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x+dx-r,y+dy-r,2*r,2*r);}}}
function pcvRep(cv){const t=canvasTex(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
// The old encaustic floor, 2.4 m to the tile: octagons in worn clay and slate with small dark dots, cracked, stained, moss in the joints.
function pcvFloorTex(){
  const N=2048,n=16,C=N/n,[cv,g]=kitCv(N,N),rn=pcvSeed(7),rgb=(c,k)=>`rgb(${c.map(v=>Math.round(v*k)).join(',')})`;
  g.fillStyle='#2c2a22';g.fillRect(0,0,N,N);
  const CLAY=[104,68,50],BUFF=[126,112,88],DOT=[44,46,50],RED=[92,44,36];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const cx=(i+.5)*C,cy=(j+.5)*C,h=C/2-2.5,q=C*.2,k=.74+.36*rn(),red=(i+j)%2===0;
    g.fillStyle=rgb(red?CLAY:BUFF,k);g.beginPath();for(const [a,b] of [[-h+q,-h],[h-q,-h],[h,-h+q],[h,h-q],[h-q,h],[-h+q,h],[-h,h-q],[-h,-h+q]])g.lineTo(cx+a,cy+b);g.closePath();g.fill();
    if(!red&&i%2){g.strokeStyle=rgb(CLAY,k*.95);g.lineWidth=5;g.beginPath();g.arc(cx,cy,C*.26,0,TAU);g.stroke();g.fillStyle=rgb(RED,k);for(let p=0;p<4;p++){const a=p*PI/2+PI/4;g.beginPath();g.ellipse(cx+Math.cos(a)*C*.12,cy+Math.sin(a)*C*.12,C*.09,C*.045,a,0,TAU);g.fill();}}
    if(rn()<.09){g.strokeStyle='rgba(20,17,13,.8)';g.lineWidth=1.6;g.beginPath();let x=cx-h,y=cy+(rn()-.5)*C*.8;g.moveTo(x,y);while(x<cx+h){x+=10+rn()*14;y+=(rn()-.5)*22;g.lineTo(Math.min(x,cx+h),y);}g.stroke();}
    if(rn()<.012){g.fillStyle='rgba(38,34,26,.9)';g.beginPath();const a0=rn()*TAU;for(let p=0;p<7;p++){const a=a0+p*TAU/7,r=C*(.14+.16*rn());g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}g.closePath();g.fill();}}
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const cx=i*C,cy=j*C,r=C*.175,k=.8+.4*rn();g.fillStyle=rgb((i+j)%n%3?DOT:RED,k);g.beginPath();g.moveTo(cx,cy-r);g.lineTo(cx+r,cy);g.lineTo(cx,cy+r);g.lineTo(cx-r,cy);g.closePath();g.fill();}
  pcvBlots(g,N,rn,70,'18,20,12',60,360,.30);pcvBlots(g,N,rn,40,'64,82,34',30,190,.22);pcvBlots(g,N,rn,26,'176,160,128',40,220,.10);
  for(let i=0;i<1500;i++){const along=rn()<.5,c=Math.floor(rn()*n)*C,x=along?rn()*N:c+(rn()-.5)*8,y=along?c+(rn()-.5)*8:rn()*N,r=2+7*rn()*rn();g.fillStyle=`rgba(${58+rn()*36|0},${78+rn()*36|0},${28+rn()*16|0},${.35+.4*rn()})`;g.beginPath();g.ellipse(x,y,along?r*2.2:r,along?r:r*2.2,0,0,TAU);g.fill();}
  const d=g.getImageData(0,0,N,N),p=d.data;for(let i=0;i<p.length;i+=4){const v=(rn()-.5)*18;p[i]+=v;p[i+1]+=v;p[i+2]+=v;}g.putImageData(d,0,0);
  const t=pcvRep(cv);
  // damp: the roughness of the same tiles, shiny where the floor is wet
  const M=512,[rc,r]=kitCv(M,M);r.fillStyle='rgb(150,150,150)';r.fillRect(0,0,M,M);pcvBlots(r,M,rn,46,'52,52,52',20,110,.6);pcvBlots(r,M,rn,30,'214,214,214',16,80,.5);const R=pcvRep(rc);R.encoding=THREE.LinearEncoding;
  return [t,R];
}
function pcvIronTex(){const N=256,[cv,g]=kitCv(N,N),rn=pcvSeed(31);g.fillStyle='#39443c';g.fillRect(0,0,N,N);pcvBlots(g,N,rn,50,'20,26,24',8,60,.5);pcvBlots(g,N,rn,46,'96,124,104',4,26,.42);pcvBlots(g,N,rn,30,'118,62,30',3,24,.55);
  for(let i=0;i<260;i++){g.fillStyle=rn()<.6?'rgba(124,68,34,.5)':'rgba(140,166,144,.4)';g.fillRect(rn()*N,rn()*N,1+rn()*3,1+rn()*3);}return pcvRep(cv);}
// old brick, 0.9 x 0.6 m, damp and green at its foot
function pcvBrickTex(){const W=768,H=512,[cv,g]=kitCv(W,H),rn=pcvSeed(77);g.fillStyle='#4a443a';g.fillRect(0,0,W,H);const bh=H/8,bw=W/4;
  for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const x=i*bw+(j%2?bw/2:0),k=.72+.5*rn(),c=[96,54,42].map((v,q)=>Math.round(v*k+(q?4*rn():10*rn())));for(const dx of [0,W]){g.fillStyle=`rgb(${c})`;g.fillRect(x+dx+3,j*bh+3,bw-6,bh-6);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+dx+3,j*bh+bh-8,bw-6,5);g.fillStyle='rgba(220,180,150,.10)';g.fillRect(x+dx+3,j*bh+3,bw-6,4);}}
  const d=g.getImageData(0,0,W,H),p=d.data;for(let i=0;i<p.length;i+=4){const v=(rn()-.5)*34;p[i]+=v;p[i+1]+=v;p[i+2]+=v;}g.putImageData(d,0,0);
  const q=g.createLinearGradient(0,H,0,H*.25);q.addColorStop(0,'rgba(38,50,24,.75)');q.addColorStop(1,'rgba(38,50,24,0)');g.fillStyle=q;g.fillRect(0,0,W,H);pcvBlots(g,W,rn,20,'60,80,36',14,70,.35);return pcvRep(cv);}
// The glass's own marks, one byte each: R condensation (mottled, beaded), G the tracks drops have run down, B dirt and algae, A leaves lying on the roof
function pcvGlassTex(){const N=512,rn=pcvSeed(5),lay=(bg,f)=>{const [cv,g]=kitCv(N,N);g.fillStyle=bg;g.fillRect(0,0,N,N);f(g);return g.getImageData(0,0,N,N).data;};
  const R=lay('#808080',g=>{pcvBlots(g,N,rn,60,'255,255,255',20,120,.35);pcvBlots(g,N,rn,60,'0,0,0',16,100,.35);for(let i=0;i<5200;i++){const r=.6+2.6*rn()**3;g.fillStyle=rn()<.5?'rgba(255,255,255,.55)':'rgba(0,0,0,.42)';g.beginPath();g.arc(rn()*N,rn()*N,r,0,TAU);g.fill();}});
  const G=lay('#000',g=>{g.lineCap='round';for(let i=0;i<64;i++){let x=rn()*N,y=rn()*N;const L=60+rn()*330,w=1.2+3.2*rn()*rn(),st=7;for(let l=0;l<L;l+=st){const nx=x+(rn()-.5)*2.6,a=.25+.7*Math.min(1,l/60);g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=w*(.7+.5*l/L);for(const dy of [0,-N]){g.beginPath();g.moveTo(x,y+l+dy);g.lineTo(nx,y+l+st+dy);g.stroke();}x=nx;}for(const dy of [0,-N]){g.fillStyle='#fff';g.beginPath();g.ellipse(x,y+L+dy,w*1.1,w*1.7,0,0,TAU);g.fill();}}});
  const B=lay('#000',g=>{pcvBlots(g,N,rn,70,'255,255,255',10,90,.4);for(let i=0;i<900;i++){g.fillStyle=`rgba(255,255,255,${.2+.4*rn()})`;g.fillRect(rn()*N,rn()*N,1+2*rn(),1+2*rn());}});
  const A=lay('#000',g=>{for(let i=0;i<15;i++){const x=40+rn()*(N-80),y=40+rn()*(N-80),s=14+rn()*16,a=rn()*TAU;g.save();g.translate(x,y);g.rotate(a);g.fillStyle=`rgba(255,255,255,${.65+.35*rn()})`;g.beginPath();g.moveTo(-s,0);g.quadraticCurveTo(-s*.2,-s*.62,s,0);g.quadraticCurveTo(-s*.2,s*.62,-s,0);g.fill();g.strokeStyle='#fff';g.lineWidth=1.6;g.beginPath();g.moveTo(-s*1.5,s*.1);g.lineTo(-s,0);g.stroke();g.restore();}});
  const d=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){const y=N-1-Math.floor(i/N),k=(y*N+i%N)*4;d[i*4]=R[k];d[i*4+1]=G[k];d[i*4+2]=B[k];d[i*4+3]=A[k];}
  const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(4,MAXANISO);t.needsUpdate=true;return t;}
function pcvMat(){
  const M=PCV.m;
  const plain=(n,c,r=.7,extra={})=>M[n]=stdMat('pcv'+n,{color:c,roughness:r,envMapIntensity:.25,...extra},{noWet:true,key:'pcvPlain'});
  plain('iron',0xe6e2d4,.62,{map:pcvIronTex(),tile:.8});plain('bronze',0x5b4226,.42,{metalness:.45,envMapIntensity:.7});
  plain('base',0xffffff,.92,{map:pcvBrickTex()});M.base.map.repeat.set(1/.9,1/.6);plain('stone',0x8b8270,.88,{map:PCV.photo.lime.tex,tile:.9});plain('soil',0x1a1610,.98);
  plain('pot',0x6d4a34,.88);plain('china',0xa9b0a4,.35);plain('blue',0x304968,.55);
  const [wc,wg]=kitCv(128,256);wg.fillStyle='#a58b70';wg.fillRect(0,0,128,256);
  for(let i=0;i<110;i++){const x=(i*47.13)%128,amp=1.5+2.5*Math.sin(i*2.13)**2;
    wg.strokeStyle=i%4===0?'rgba(70,37,18,.30)':'rgba(230,204,167,.10)';wg.lineWidth=.5+(i%3)*.35;
    wg.beginPath();for(let y=0;y<=256;y+=8){const q=x+amp*Math.sin(y*TAU/256+i*.19)+.6*Math.sin(y*TAU/64+i);if(y===0)wg.moveTo(q,y);else wg.lineTo(q,y);}wg.stroke();}
  plain('wood',0x6e4c33,.55,{map:pcvRep(wc),tile:.60});plain('plank',0x8a7a66,.86,{map:PCV.photo.bark.tex,tile:1.1});
  plain('trunk',0x7a6650,.95,{map:PCV.photo.bark.tex});
  plain('cane',0x7a5736,.6);plain('caneDark',0x4d3421,.66);plain('piping',0x8d7648,.76);
  plain('velvet',0x24382c,.95);plain('velvetRose',0x5b2628,.92);plain('linen',0xb7a988,.90);
  plain('glaze',0x3c5244,.3);plain('ivory',0xc4b794,.34);plain('porcelainBlue',0x2c4b71,.4);
  plain('weave',0x9a7a55,.77,{map:PCV.photo.rattan.tex,tile:.16});plain('floral',0x9c8a78,.91,{map:PCV.photo.damaskC.tex,tile:.26});
  plain('cush',0xb2aa8a,.88);plain('burgundy',0x4f2222,.85);plain('paper',0xcdb98c,.94);plain('book',0x2e4033,.78);
  plain('rug',0x9a8674,.96,{map:PCV.photo.aubusson.tex,cast:false});
  const [ft,fr]=pcvFloorTex();plain('floor',0xffffff,1,{map:ft,roughnessMap:fr,tile:2.4,cast:false,vertexColors:true,envMapIntensity:.8});
  plain('rosette',0x7f7668,.4,{map:pcvRosette(),cast:false,envMapIntensity:.6});plain('mat',0x6d5a3c,.98,{map:PCV.photo.rattan.tex,tile:.09});
  plain('tea',0x3a1a0c,.2);plain('boot',0x332e26,.57);plain('sole',0x1d1a16,.85);plain('leather',0x483a2f,.62);plain('gilt',0x9c7844,.4,{metalness:.5,envMapIntensity:.8});plain('umbrella',0x20362e,.88);
  plain('moss',0xffffff,1,{vertexColors:true,map:pcvMossTex(),envMapIntensity:0});plain('tag',0xcfc4a4,.9);plain('zinc',0x7d8482,.5,{metalness:.5,envMapIntensity:.7});plain('bath',0xb9b29f,.35,{envMapIntensity:.5});
  // wax: the top of each candle glows with its own flame
  const [xc,xg]=kitCv(4,64),q=xg.createLinearGradient(0,0,0,64);q.addColorStop(0,'#ffb868');q.addColorStop(.22,'#c06a28');q.addColorStop(.6,'#3a1a08');q.addColorStop(1,'#000');xg.fillStyle=q;xg.fillRect(0,0,4,64);
  plain('wax',0xd9cba8,.55,{emissive:col(0xffffff),emissiveMap:canvasTex(xc),emissiveIntensity:.8});
  plain('lamp',0xffc076,.55,{emissive:col(0xffa040),emissiveIntensity:1.2});
  M.leaf=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,name:'pcvLeafV'});
  // outside: their own materials, so the garden can be photographed for the glass without the room
  plain('flags',0x8d8474,.32,{map:PCV.photo.flags.tex,tile:1.5,cast:false});plain('lawn',0x56663f,.95,{map:PCV.photo.lawn.tex,tile:5,cast:false});plain('ostone',0x857d6d,.85,{map:PCV.photo.lime.tex,tile:1.2});
}
// ---------- candles ----------
function pcvFlame(x,y,z,s,hs,grp){PCV.flames.push([x,y,z,s]);halo(x,y+.028*s,z,hs===undefined?.42:hs,[1,.60,.27],grp||0,0,x*3+z);}
// a candle with its base at y: r radius, h height; thick ones have a burnt-down rim and runs of wax
function pcvCandle(x,y,z,h,r=.03,hs){const n=10;SB.add(latheG([[r*1.25,0],[r*1.02,.012],[r,h*.4],[r*.97,h*.8],[r*.96,h],[r*.7,h-.006],[0,h-.010]],n),PCV.m.wax,mtx(x,y,z,0,pcvRand()*TAU));
  for(let i=0;i<3;i++){const a=pcvRand()*TAU,l=h*pcvRange(.25,.75);SB.add(latheG([[0,0],[r*.24,.01],[r*.17,l*.6],[r*.1,l]],5),PCV.m.wax,mtx(x+Math.cos(a)*r*.95,y+h-l-.003,z+Math.sin(a)*r*.95));}
  SB.add(cylG(.0016,.0016,.016,4,true),PCV.m.sole,mtx(x,y+h-.002,z));pcvFlame(x,y+h+.006,z,clamp(r/.03,.75,1.25),hs);}
function pcvCluster(x,y,z,n,R,h=.16){for(let i=0;i<n;i++){const a=i*2.39996+x,q=R*Math.sqrt((i+.3)/n)*1.35;pcvCandle(x+Math.cos(a)*q,y,z+Math.sin(a)*q,h*pcvRange(.45,1.25),pcvRange(.020,.032),i?.12:.36);}}
function pcvBuildFlames(){const F=PCV.flames,b=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry();g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('uv',b.attributes.uv);
  g.setAttribute('aF',new THREE.InstancedBufferAttribute(new Float32Array(F.flat()),4));g.instanceCount=F.length;PCV.fu={uTime:SHU.uTime,uK:{value:1}};
  const m=new THREE.ShaderMaterial({uniforms:PCV.fu,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
   vertexShader:`attribute vec4 aF;uniform float uTime;varying vec2 vU;varying float vS;void main(){vS=aF.x*7.+aF.z*13.;vU=uv;vec3 t=cameraPosition-aF.xyz;vec2 r=normalize(vec2(t.z,-t.x)+1e-5);float w=sin(uTime*2.1+vS)*.5+sin(uTime*5.3+vS*2.)*.25;
     float h=aF.w*(.058+.007*sin(uTime*6.7+vS*3.)+.004*sin(uTime*13.+vS));vec3 p=aF.xyz+vec3(r.x,0.,r.y)*(position.x*.034*aF.w+w*.007*aF.w*uv.y*uv.y)+vec3(0.,uv.y*h,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform float uK;varying vec2 vU;varying float vS;void main(){float y=vU.y,x=abs(vU.x-.5)*2.;float w=sqrt(max(y,0.))*pow(max(1.-y,0.),.75)*1.55;float f=1.-smoothstep(w*.45,w+.02,x);float c=1.-smoothstep(0.,w*.62+.01,x);
     vec3 col=mix(vec3(1.,.36,.06),vec3(1.,.80,.42),c*smoothstep(.05,.5,y));col=mix(vec3(.10,.16,.6),col,smoothstep(0.,.22,y));gl_FragColor=vec4(col*f*(.5+1.5*c)*uK*step(.02,y),1.);}`});
  const me=new THREE.Mesh(g,m);me.name='pcvFlames';me.frustumCulled=false;me.renderOrder=6;PCV.flameMesh=me;scene.add(me);STATS.draws++;}
// ---------- foliage ----------
const PCV_GR=[[.034,.062,.016],[.050,.088,.020],[.074,.118,.026],[.044,.078,.028],[.110,.140,.036]];
function pcvLeafAdd(p,d,s,w,c,tip=1.7){const g=kitLeafG(2);SB.add(kitColG(g,kitHeadM(p,d,s,pcvRand()*TAU).multiply(new THREE.Matrix4().makeScale(w,1,1)),c,c.map(v=>v*tip),.25),PCV.m.leaf);}
// a trailing vine: heart-shaped leaves along a path, denser and smaller towards its tip
function pcvVine(pts,n=30,s=.085){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));SB.add(new THREE.TubeGeometry(c,Math.max(6,pts.length*4),.004,4,false),PCV.m.caneDark,mtx(0,0,0));
  for(let i=0;i<n;i++){const t=(i+pcvRand())/n,p=c.getPoint(t),a=pcvRand()*TAU;pcvLeafAdd([p.x,p.y,p.z],[Math.cos(a),-.55+.7*pcvRand(),Math.sin(a)],s*pcvRange(.7,1.25)*(1.1-.4*t),.85,PCV_GR[i%5]);}}
function pcvStone(x,y,z,p,n,rad){let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);SB.add(kitLathe(p,n,Math.max(1,Math.round(TAU*rad/.9)),L/.9),PCV.m.stone,mtx(x,y,z));}
function pcvPot(x,y,z,r,h,m='pot'){pcvTurn(m,x,y,z,[[0,0],[r*.66,0],[r*.76,.02],[r*.94,h*.78],[r*1.06,h*.80],[r*1.07,h],[r*.93,h],[r*.9,h*.86],[0,h*.86]],16);SB.add(new THREE.CircleGeometry(r*.92,14),PCV.m.soil,mtx(x,y+h*.88,z,-PI/2));}
// a feather palm: arching fronds of narrow leaflets on a slim ringed trunk, high enough to walk under
function pcvPalm(x,y,z,h,L,n=11,lean=0){const top=[x+lean,y+h,z+lean*.4],mid=[x+lean*.3,y+h*.55,z];
  const c=new THREE.CatmullRomCurve3([[x,y,z],mid,top].map(p=>new THREE.Vector3(...p)));SB.add(new THREE.TubeGeometry(c,10,.05,8,false),PCV.m.trunk,mtx(0,0,0));
  for(let i=1;i<9;i++){const p=c.getPoint(i/9);SB.add(new THREE.TorusGeometry(.052,.006,4,10),PCV.m.trunk,mtx(p.x,p.y,p.z,PI/2));}
  for(let k=0;k<n;k++){const a=k*2.39996+x,l=L*pcvRange(.8,1.1),up=.32+.75*((k*5)%n)/n,ca=Math.cos(a),sa=Math.sin(a),pt=t=>{const r=l*t*(1-.18*t*up);let X=top[0]+ca*r,Y=top[1]+l*(up*t-.95*t*t),Z=top[2]+sa*r;X=clamp(X,-PCX+.12,PCX-.12);Y=Math.min(Y,pcvRoof(X)-.14);return [X,Y,Z];};
    for(let i=0;i<6;i++)pcvRod('caneDark',pt(i/6),pt((i+1)/6),.007*(1-i/8),4);
    for(let j=1;j<=13;j++){const t=j/13.5,p=pt(t),q=pt(Math.min(1,t+.06)),dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],dl=Math.hypot(dx,dy,dz)||1,s=.36*L*Math.sin(PI*(.12+.82*t))**.7;for(const sd of [-1,1])pcvLeafAdd(p,[dx/dl*.75-sa*sd*.9,dy/dl*.5-.42,dz/dl*.75+ca*sd*.9],s,.13,PCV_GR[(k+(j>>2))%4],1.9);}}}
// a tree fern: a shaggy trunk under a crown of real fern fronds (the scanned fern, large)
function pcvTreeFern(x,y,z,h,s,cl){SB.add(latheG([[.17,0],[.12,.10],[.095,h*.5],[.11,h*.85],[.13,h],[0,h+.03]],10),PCV.m.trunk,mtx(x,y,z));for(let i=0;i<26;i++){const a=pcvRand()*TAU,yy=y+pcvRand()*h;pcvLeafAdd([x+Math.cos(a)*.1,yy,z+Math.sin(a)*.1],[Math.cos(a),-.7,Math.sin(a)],.12,.12,[.05,.035,.018],1.3);}
  photoPut('fernwild',x,y+h-.10*s,z,x*5,s,{color:0xc8d0b4},{cluster:cl});photoPut('fernwild',x,y+h-.02*s,z,x*5+1.3,s*.72,{color:0xc8d0b4},{cluster:cl});}
function pcvMossTex(){const N=256,[cv,g]=kitCv(N,N),rn=pcvSeed(91);g.fillStyle='#3a4720';g.fillRect(0,0,N,N);for(let i=0;i<9000;i++){const k=rn();g.fillStyle=k<.4?'rgba(20,28,10,.6)':k<.8?'rgba(92,112,40,.55)':'rgba(150,160,74,.5)';g.fillRect(rn()*N,rn()*N,1+2*rn(),1+2*rn());}return pcvRep(cv);}
function pcvMoss(x,y,z,rx,rz=rx,h=.03){const n=14,R=4,p=[0,1,0],u=[0,0],c=[1,1,1],ix=[],sd=pcvRand()*9;h=Math.min(h,.022+.12*Math.min(rx,rz));
  for(let j=1;j<=R;j++)for(let i=0;i<n;i++){const a=i*TAU/n,q=j/R,k=1+.22*Math.sin(a*3+sd)+.16*Math.sin(a*5+sd*2)+.10*Math.sin(a*9+sd*3),b=pcvRand()*.35-.15,X=Math.cos(a)*q*k,Z=Math.sin(a)*q*k,v=j===R?.45:.8+.4*pcvRand();p.push(X,j===R?-.05:(1-q*q)*(1+b)+.12*b,Z);u.push(X*rx/.16,Z*rz/.16);c.push(v,v,v);}
  for(let i=0;i<n;i++){const k=(i+1)%n;ix.push(0,1+k,1+i);for(let j=0;j<R-1;j++){const a=1+j*n+i,b=1+j*n+k;ix.push(a,b,b+n,a,b+n,a+n);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.scale(rx,h,rz);g.computeVertexNormals();SB.add(g,PCV.m.moss,mtx(x,y,z,0,pcvRand()*6));}
// ---------- the house ----------
const PCV_COLS=[-3.7,-2.8,-1.9,-1,-.333,.333,1,1.9,2.8,3.7], PCV_WIPE=[2.35,1.27];
function pcvShell(){
  const M=PCV.m;cover(-PCX,-PCZ,PCX,PCZ,(x)=>pcvRoof(x),.95);
  pcvBox('ostone',0,-.16,0,2*PCX+.3,.28,2*PCZ+.3);
  // the floor: darker and greener towards the walls and round the pool
  {const g=new THREE.PlaneGeometry(2*PCX-.1,2*PCZ-.1,28,42),P=g.attributes.position,u=g.attributes.uv,c=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const x=P.getX(i),z=-P.getY(i),e=Math.min(PCX-Math.abs(x),PCZ-Math.abs(z)),w=sstep(1.3,.1,e),p=sstep(.5,0,Math.abs(Math.hypot(x,z-.8)-1.05)),k=(.92+.16*Math.sin(x*2.3+z*1.1)*Math.sin(z*1.7-x))*(1-.5*w)*(1-.35*p),gr=.16*Math.max(w,p);c.set([k*(1-gr),k,k*(1-gr*1.6)],i*3);u.setXY(i,x,z);}
   g.setAttribute('color',new THREE.BufferAttribute(c,3));g.userData.metric=true;SB.add(g,M.floor,mtx(0,.001,0,-PI/2),{uvOff:[0,0]});}
  SB.add(new THREE.CircleGeometry(.62,48),M.rosette,mtx(0,.004,-3.3,-PI/2));
  const sideBrick=(x,z,w,d)=>{const g=boxG(w,.60,d);SB.add(g,M.base,mtx(x,.30,z),{uvOff:[0,.3]});};
  for(const s of [-1,1]){
    sideBrick(s*PCX,0,.26,2*PCZ+.26);pcvBox('stone',s*PCX,.635,0,.36,.07,2*PCZ+.36);
    for(let j=0;j<=14;j++){const z=-PCZ+j*.8;pcvBox('iron',s*PCX,(PCE+.67)/2,z,j%2?.032:.055,PCE-.67,.045);
      if(j%4===0&&j&&j<14)pcvTurn('iron',s*(PCX-.05),.67,z,[[.085,0],[.09,.05],[.06,.10],[.042,.18],[.040,1.45],[.062,1.50],[.045,1.55],[.085,1.72],[.10,1.80]],10);}
    for(const y of [.69,1.65,PCE])pcvBox('iron',s*PCX,y,0,.06,y===PCE?.09:.045,2*PCZ);
    for(let j=0;j<7;j++)SB.add(pcvPierced(1.54,.20,[[-.55,.065],[-.275,.03],[0,.065],[.275,.03],[.55,.065]]),M.iron,mtx(s*(PCX-.05),PCE-.145,-PCZ+.8+j*1.6,0,PI/2,0));
  }
  const NR=12,arc=[];for(let i=0;i<=NR;i++){const a=PI-i*PI/NR;arc.push([PCX*Math.cos(a),PCE+PCR*Math.sin(a)]);}
  for(let j=0;j<=14;j++){const z=-PCZ+j*.8;for(let i=0;i<NR;i++)pcvRod('iron',[...arc[i],z],[...arc[i+1],z],j%4===0?.045:j%2?.014:.024,j%4?4:6);}
  for(const [i,[x,y]] of arc.entries())pcvRod('iron',[x,y,-PCZ],[x,y,PCZ],i===NR/2?.04:.015,4);
  // tie rods with a scroll at each end: something for the lanterns and the ivy to hang from
  for(const z of [-2.4,.8,4]){pcvRod('iron',[-PCX,PCE+.03,z],[PCX,PCE+.03,z],.014,6);pcvRod('iron',[0,PCE+.03,z],[0,PCE+PCR,z],.010,5);for(const s of [-1,1]){pcvRing('iron',s*(PCX-.24),PCE-.10,z,.115,.012);pcvRing('iron',s*(PCX-.46),PCE-.045,z,.062,.010);}}
  for(const z of [-PCZ,PCZ]){const sz=Math.sign(z),DW=1;
    for(const s of [-1,1]){const w=PCX-DW,c=s*(DW+w/2);SB.add(boxG(w,.60,.26),M.base,mtx(c,.30,z),{uvOff:[0,.3]});pcvBox('stone',c,.635,z,w+.02,.07,.36);for(const y of [.69,1.65])pcvBox('iron',c,y,z,w,.045,.06);
      pcvBox('iron',s*DW,(PCE)/2,z,.09,PCE,.10);
      for(const x of [1.9,2.8]){const t=pcvRoof(x);pcvBox('iron',s*x,(t+.67)/2,z,.034,t-.67,.045);}
      const xx=s*.333;pcvBox('iron',xx,(pcvRoof(xx)+3.2)/2,z,.03,pcvRoof(xx)-3.2,.045);pcvBox('iron',s*DW,(pcvRoof(DW)+PCE)/2,z,.034,pcvRoof(DW)-PCE,.045);}
    pcvBox('iron',0,PCE,z,2*PCX,.07,.07);pcvBox('iron',0,2.24,z,2,.07,.10);
    for(let i=0;i<14;i++){const a=i*PI/14,b=(i+1)*PI/14,c=PCE-.18;pcvRod('iron',[.98*Math.cos(a),c+.98*Math.sin(a),z],[.98*Math.cos(b),c+.98*Math.sin(b),z],.026);if(i&&i%2===0)pcvRod('iron',[0,c,z],[.98*Math.cos(a),c+.98*Math.sin(a),z],.012);}
    pcvBox('ostone',0,-.144,z+sz*.10,2.1,.312,.40);pcvBox('ostone',0,-.225,z+sz*.475,2.22,.15,.35);
    for(const s of [-1,1]){   // the garden doors stand open to the storm; the pair behind you is shut
      const hx=s*.945,hz=z+sz*.075,a=(sz>0?104:0)*PI/180,dx=-s*Math.cos(a),dz=sz*Math.sin(a),ry=Math.atan2(-dz,dx),LL=.935;
      const P=(u,y)=>[hx+dx*u,y,hz+dz*u],B=(u,y,w,h,d,m='iron')=>SB.add(boxG(w,h,d),M[m],mtx(hx+dx*u,y,hz+dz*u,0,ry,0));
      B(.03,1.11,.06,2.18,.045);B(LL-.03,1.11,.06,2.18,.045);B(LL/2,.09,LL,.14,.045);B(LL/2,.62,LL,.055,.045);B(LL/2,2.17,LL,.065,.045);B(LL/2,.36,LL-.1,.47,.026);B(LL/2,1.4,.022,1.5,.03);B(LL/2,1.40,LL-.1,.022,.03);
      for(const w of [-1,1]){const ox=-dz*w*.045,oz=dx*w*.045;SB.add(boxG(.035,.12,.012),M.bronze,mtx(hx+dx*(LL-.03)+ox*.6,1.04,hz+dz*(LL-.03)+oz*.6,0,ry,0));SB.add(new THREE.SphereGeometry(.024,8,6),M.bronze,mtx(hx+dx*(LL-.03)+ox*1.3,1.05,hz+dz*(LL-.03)+oz*1.3));}
      PCV.leaves=PCV.leaves||[];PCV.leaves.push([P(.06,.65),P(LL-.06,.65),P(LL-.06,2.14),P(.06,2.14)]);
    }}
  // ---- the panes ----
  const mk=()=>({p:[],n:[],a:[],m:[],i:[]}),G=mk(),W=mk(),D=mk();
  // a,b,c,d: corners (left foot, right foot, right head, left head), facing the way n points; pv: pane-local uv of each corner; o: offset of the marks
  function pane(T,q,n,pv,mu){const o=T.p.length/3,A=new THREE.Vector3(...q[1]).sub(new THREE.Vector3(...q[0])),B=new THREE.Vector3(...q[3]).sub(new THREE.Vector3(...q[0])),flip=A.cross(B).dot(new THREE.Vector3(...n))<0;q.forEach((p,k)=>{T.p.push(...p);T.n.push(...n);T.a.push(...pv[k]);T.m.push(...mu[k]);});T.i.push(...(flip?[o,o+2,o+1,o,o+3,o+2]:[o,o+1,o+2,o,o+2,o+3]));}
  const U=[[0,0],[1,0],[1,1],[0,1]];
  for(const s of [-1,1])for(let j=0;j<14;j++)for(const [y0,y1] of [[.66,1.65],[1.65,PCE]]){const z0=-PCZ+j*.8,z1=z0+.8,o=pcvRand();pane(G,[[s*PCX,y0,z0],[s*PCX,y0,z1],[s*PCX,y1,z1],[s*PCX,y1,z0]],[-s,0,0],U,[[z0+o*9,y0+o],[z1+o*9,y0+o],[z1+o*9,y1+o],[z0+o*9,y1+o]]);}
  let sl=0;for(let i=0;i<NR;i++){const [x0,y0]=arc[i],[x1,y1]=arc[i+1],l=Math.hypot(x1-x0,y1-y0),up=i<NR/2,nx=(y1-y0)/l,ny=-(x1-x0)/l;for(let j=0;j<14;j++){const z0=-PCZ+j*.8,z1=z0+.8,o=pcvRand();const lo=up?[x0,y0]:[x1,y1],hi=up?[x1,y1]:[x0,y0],v=(up?i:NR-1-i)*l;pane(G,[[...lo,z0],[...lo,z1],[...hi,z1],[...hi,z0]],[nx,ny,0],U,[[z0+o*9,v+o],[z1+o*9,v+o],[z1+o*9,v+l+o],[z0+o*9,v+l+o]]);}sl+=l;}
  for(const z of [-PCZ,PCZ]){const nz=-Math.sign(z);for(let c=0;c<PCV_COLS.length-1;c++){const x0=PCV_COLS[c],x1=PCV_COLS[c+1],door=c>2&&c<6,o=pcvRand();
      if(!door)for(const [y0,y1] of [[.66,1.65],[1.65,PCE]])pane(z>0&&y0<1&&x0===1.9?W:G,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],[0,0,nz],U,[[x0+o*9,y0+o],[x1+o*9,y0+o],[x1+o*9,y1+o],[x0+o*9,y1+o]]);
      const S=8;for(let k=0;k<S;k++){const f0=k/S,f1=(k+1)/S,a=lerp(x0,x1,f0),b=lerp(x0,x1,f1),yb=door?2.27:PCE,H=pcvRoof((x0+x1)/2)-yb,ya=pcvRoof(a),yc=pcvRoof(b);pane(G,[[a,yb,z],[b,yb,z],[b,yc,z],[a,ya,z]],[0,0,nz],[[f0,0],[f1,0],[f1,Math.min(1,(yc-yb)/H)],[f0,Math.min(1,(ya-yb)/H)]],[[a+o*9,yb+o],[b+o*9,yb+o],[b+o*9,yc+o],[a+o*9,ya+o]]);}}}
  for(const q of PCV.leaves){const A=new THREE.Vector3(...q[1]).sub(new THREE.Vector3(...q[0])),n=new THREE.Vector3(-A.z,0,A.x).normalize(),L=A.length(),o=pcvRand()*5;for(const s of [1,-1])pane(D,q,[n.x*s,0,n.z*s],U,[[o,.65],[o+L,.65],[o+L,2.14],[o,2.14]]);}
  const geo=T=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(T.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(T.n,3));g.setAttribute('aP',new THREE.Float32BufferAttribute(T.a,2));g.setAttribute('aM',new THREE.Float32BufferAttribute(T.m,2));g.setIndex(T.i);return g;};
  const cube=n=>new THREE.WebGLCubeRenderTarget(n,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,stencilBuffer:true});
  PCV.out=PCV.out||cube(256);PCV.inn=PCV.inn||cube(256);
  const GU={};for(const k of ['uGrOn','uGrLift','uGrGain','uGrGam','uGrSat','uGrCon','uGrTame','uGrSoft','uGradeN'])if(SHU[k])GU[k]=SHU[k];
  PCV.gu={...GU,tOut:{value:PCV.out.texture},tG:{value:pcvGlassTex()},uLite:SHU.uLite,uTime:SHU.uTime,uWet:{value:1},uFl:{value:0},uMilk:{value:new THREE.Color(.05,.06,.08)},uL:{value:Array.from({length:5},()=>new THREE.Vector4(0,-9,0,0))},uBolt:{value:new THREE.Vector3(9,18,39).normalize()},uWarm:{value:col(0xffa75c)}};
  const vs='attribute vec2 aP,aM;varying vec2 vP,vM;varying vec3 vW,vN;void main(){vP=aP;vM=aM;vN=normal;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
  const marks=`varying vec2 vP,vM;varying vec3 vW,vN;uniform sampler2D tG;uniform float uTime,uWet,uLite;
   vec4 marks(out float edge,out float drip){vec4 s=texture2D(tG,vM*1.15);float r1=texture2D(tG,vec2(vM.x*1.7+.37,vM.y*.55+uTime*.045)).g,r2=0.;if(uLite<.5)r2=texture2D(tG,vec2(vM.x*1.1+.71,vM.y*.42+uTime*.11)).g;drip=max(r1,r2*.8)*uWet;
     vec2 e=min(vP,1.-vP);edge=1.-smoothstep(0.,.30,min(e.x,e.y*.9));edge=max(edge*edge,.8*(1.-smoothstep(0.,.22,vP.y)));return s;}`;
  const inside=wipe=>`uniform samplerCube tOut;uniform float uFl;uniform vec3 uMilk,uBolt,uWarm;uniform vec4 uL[5];`+marks+`void main(){float edge,drip;vec4 s=marks(edge,drip);vec3 d=normalize(vW-cameraPosition);
    float fog=clamp(.80+.55*(s.r-.5)+.30*edge-.46*s.g-.26*drip,0.,1.);`
    +(wipe?`vec2 q=(vW.xy-vec2(${PCV_WIPE[0]},${PCV_WIPE[1]}))/vec2(.37,.27);q.y+=.25*q.x*q.x*sin(q.x*3.);float wp=length(q)+.22*(s.r-.5)+.10*sin(atan(q.y,q.x)*9.+q.x*4.)-.0;float al=max(smoothstep(.74,.98,wp),max(smoothstep(.5,.95,s.g)*.55,smoothstep(.4,.9,drip)*.5));al=max(al,.05);fog*=smoothstep(.7,1.2,wp);`:'')
    +`vec3 j=d+(vec3(s.r,s.g,s.b)-vec3(.5,.1,.3))*.10*fog;vec3 c=textureLod(tOut,j,mix(.4,4.1,fog)).rgb;c=mix(c,uMilk,.42*fog);
    vec3 r=reflect(d,vN);float g=0.,k=0.;for(int i=0;i<5;i++){vec3 l=uL[i].xyz-vW;float q2=dot(l,l);g+=uL[i].w/(.22+q2);if(uLite<.5)k+=uL[i].w*pow(max(dot(l,r)*inversesqrt(q2),0.),mix(420.,46.,fog))*mix(1.6,.30,fog);}
    c+=uWarm*(g*.062*(.35+.65*fog)+k*.55)*(.8+.5*s.r);c*=1.+.20*(drip-.2*s.r)*uWet;
    float roof=smoothstep(2.6,2.75,vW.y);c*=1.-.80*texture2D(tG,vM*.62+.31).a*roof;
    float gr=smoothstep(.25,.95,s.b*.75+edge*.72);c=mix(c,c*vec3(.38,.46,.22)+vec3(.0016,.0026,.0007),gr*.82);
    c+=uFl*vec3(.50,.58,.85)*(.18+.9*pow(max(dot(d,uBolt),0.),3.))*(.55+.45*fog)*(1.-.6*gr);
    gl_FragColor=vec4(c,${wipe?'al':'1.'});\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}`;
  PCV.gi={...GU,tIn:{value:PCV.inn.texture},tG:PCV.gu.tG,uLite:SHU.uLite,uTime:SHU.uTime,uWet:PCV.gu.uWet,uFl:PCV.gu.uFl,uMilk:PCV.gu.uMilk,uWarm:PCV.gu.uWarm,uGlow:{value:0}};
  const outside=`uniform samplerCube tIn;uniform float uFl,uGlow;uniform vec3 uMilk,uWarm;`+marks+`void main(){float edge,drip;vec4 s=marks(edge,drip);vec3 d=normalize(vW-cameraPosition);
    vec3 o=vW-vec3(0.,2.1,0.),b=vec3(3.4,2.,5.2),t3=(sign(d)*b-o)/(d+vec3(1e-4));float t=max(min(t3.x,min(t3.y,t3.z)),.3);vec3 h=vW+d*t-vec3(0.,1.55,-1.2);
    ${`float fog=clamp(.72+.5*(s.r-.5)+.3*edge-.6*s.g-.35*drip,0.,1.);`}vec3 c=textureLod(tIn,h+(s.rgb-.4)*.25*fog,mix(.6,3.6,fog)).rgb*1.25;c+=uWarm*uGlow*fog*(.6+.6*s.r)*(1.-.5*edge);c=mix(c,uMilk,.18+.2*edge);
    float gr=smoothstep(.3,.95,s.b*.75+edge*.7);c=mix(c,c*vec3(.38,.46,.22),gr*.8);c*=1.+.5*drip;c+=uFl*vec3(.3,.35,.5);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}`;
  const add=(g,fs,u,side,name)=>{const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,side});m.name=name;const me=new THREE.Mesh(g,m);me.name=name;me.frustumCulled=false;PCV.glass.push(me);scene.add(me);STATS.draws++;STATS.tris+=g.index.count/3;return me;};
  PCV.glass=[];const gg=geo(G),wg=geo(W);add(gg,inside(false),PCV.gu,THREE.FrontSide,'pcvGlassIn');{const w=add(wg,inside(true),PCV.gu,THREE.DoubleSide,'pcvGlassWiped');w.material.transparent=true;w.material.depthWrite=false;w.renderOrder=2;}add(geo(D),inside(false),PCV.gu,THREE.FrontSide,'pcvGlassDoors');
  const back=add(gg,outside,PCV.gi,THREE.BackSide,'pcvGlassOut');back.userData.noEnv=true;PCV.back=back;
}
// The two pictures the glass is made of. Same state as the engine's room capture (linear, no tone mapping, no shadow redraw), one cube face a frame.
function pcvIsOut(o){const n=(o.material&&o.material.name)||'';return /^pcv(flags|lawn|ostone|hedge|lampO)$/.test(n)||/^art:(trees|manor|clouds)/.test(o.name)||/^art_(trees|manor|clouds)/.test(n);}
// The garden is drawn after everything else: the misted glass is solid, so whatever of the garden is behind it is never shaded (near-first order, 18_finish, goes by mean distance and drew the stone and trees first).
function pcvGardenLast(){if(!FORD.L||FORD.L===PCV.ford)return;PCV.ford=FORD.L=FORD.L.filter(e=>!pcvIsOut(e.o));scene.traverse(o=>{if(o.isMesh&&o!==skyMesh&&pcvIsOut(o)&&o.renderOrder>=0&&!o.material.transparent)o.renderOrder=.9;});}
function pcvFace(which,face){
  const out=which==='out',rt=out?PCV.out:PCV.inn,hid=[],hide=o=>{if(o.visible){o.visible=false;hid.push(o);}};
  if(!PCV.cam)PCV.cam={};const cam=PCV.cam[which]||(PCV.cam[which]=new THREE.CubeCamera(.1,6000,rt));cam.position.set(0,out?1.6:1.55,out?.6:-1.2);cam.updateMatrixWorld(true);
  scene.traverse(o=>{if(o===scene||o.isLight||!(o.isMesh||o.isPoints||o.isLine||o.isSprite))return;const o2=pcvIsOut(o);if(o===skyMesh||o.isPoints||o.isLine||o.isSprite||o===PCV.back||o===PCV.water||(XR.rig&&XR.rig.getObjectById(o.id)))return hide(o);if(out?!o2:o2)hide(o);});
  const es=skyScene.children[0],S={sa:renderer.shadowMap.autoUpdate,nu:renderer.shadowMap.needsUpdate,tm:renderer.toneMapping,oe:renderer.outputEncoding,prev:renderer.getRenderTarget()};
  es.position.copy(cam.position);es.renderOrder=-10;scene.add(es);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;renderer.toneMapping=THREE.NoToneMapping;renderer.outputEncoding=THREE.LinearEncoding;
  try{renderer.setRenderTarget(rt,face);renderer.render(scene,cam.children[face]);}
  finally{renderer.setRenderTarget(S.prev);skyScene.add(es);es.position.set(0,0,0);hid.forEach(o=>o.visible=true);renderer.shadowMap.autoUpdate=S.sa;renderer.shadowMap.needsUpdate=S.nu;renderer.toneMapping=S.tm;renderer.outputEncoding=S.oe;}
}
function pcvCapture(el){
  const q=v=>Math.round(v),key=[q(el/(XR.on?2:.7)),q(SHU.uCloud.value*4),ENV.weather,ENV.sw.lanterns?1:0,q((ENV.tdn||0)*2)].join();
  if(!PCV.job&&key!==PCV.key&&(SCENV.QA||!PCV.key||ENV.time-(PCV.capT||0)>(XR.on?15:1.5))){PCV.key=key;PCV.capT=ENV.time;PCV.job={i:0,all:SCENV.QA||!PCV.done};}
  const J=PCV.job;if(!J)return;do{pcvFace(J.i<6?'out':'inn',J.i%6);J.i++;}while(J.all&&J.i<12);
  if(J.i>=12){PCV.job=null;if(!PCV.done){PCV.done=true;SCENV.key='';}}}
// ---------- furniture and finds ----------
function pcvTable(x,z,r){pcvTurn('caneDark',x,0,z,[[.17,0],[.18,.035],[.11,.07],[.06,.12],[.042,.31],[.07,.45],[.045,.60],[.09,.70],[.12,.73]],20);
  for(let i=0;i<4;i++){const a=i*TAU/4+.4,c=Math.cos(a),s=Math.sin(a);SB.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x,.30,z],[x+c*.12,.19,z+s*.12],[x+c*.22,.07,z+s*.22],[x+c*.28,.035,z+s*.28]].map(p=>new THREE.Vector3(...p))),10,.024,7,false),PCV.m.caneDark,mtx(0,0,0));}
  pcvTurn('wood',x,.73,z,[[0,0],[r-.015,0],[r,.015],[r,.047],[r-.012,.06],[0,.06]],36);colCirc(x,z,r*.96,'table');}
// a tin cup on three chains with a stub of candle in it, hung from the vault
function pcvHung(x,y,z,yTop){const t=yTop===undefined?pcvRoof(x)-.03:yTop;pcvTurn('bronze',x,y,z,[[0,0],[.045,0],[.058,.02],[.060,.055],[.055,.055],[.05,.022],[0,.02]],12);for(let i=0;i<3;i++){const a=i*TAU/3+x;pcvRod('bronze',[x+.057*Math.cos(a),y+.05,z+.057*Math.sin(a)],[x,y+.30,z],.0022,3);}pcvRod('bronze',[x,y+.30,z],[x,t,z],.0026,3);pcvCandle(x,y+.02,z,.055,.034,.5);}
function pcvLantern(x,y,z,ry=0,s=1){if(photoPut('stormlantern',x,y,z,ry,s)){pcvFlame(x,y+.105*s,z,.8*s,.5);return;}pcvCandle(x,y,z,.14,.035);}
function pcvTag(x,z,ry,y=0){pcvBox('caneDark',x,y+.10,z,.012,.20,.008,0,ry);pcvBox('tag',x,y+.21,z,.085,.05,.006,-.25,ry);}
function pcvFurniture(){const M=PCV.m;kitFlMats();
  const lamp=(k,x,y,z,n)=>{PL[k]=[x,y,z];if(n)hitBox(n,x,y,z,.4,.5,.4,'lanterns');};
  // ---- the lily pool, with the bust that wears the gardener's hat ----
  {const X=0,Z=.8;pcvStone(X,0,Z,[[.98,0],[1.02,.02],[1.0,.09],[.93,.12],[.90,.32],[.97,.36],[1.03,.38],[1.03,.45],[.84,.455],[.82,.42],[.82,.10]],44,1);colCirc(X,Z,1.05,'lily pool');
   pcvStone(X,.10,Z,[[.20,0],[.20,.22],[.23,.26],[.13,.33],[.105,.42],[.10,.78],[.12,.82],[.17,.86],[.17,.92],[0,.92]],18,.2);
   photoPut('bust',X,1.02,Z,PI+.25,1.0,{color:0xc9c4b4});photoPut('strawhat',0,0,0,0,1,{color:0xb09a70},{m:mtx(X+.01,1.455,Z+.0,.10,PI+.5,-.16,1.22,1.22,1.22)});
   for(let i=0;i<11;i++){const a=i*TAU/11+.2*Math.sin(i*9),R=.945;if(i%4!==1)pcvCandle(X+R*Math.cos(a),.452,Z+R*Math.sin(a),pcvRange(.05,.17),pcvRange(.022,.036),i%2?.4:.55);}
   for(let i=0;i<9;i++){const a=i*TAU/9+.3;pcvMoss(X+1.05*Math.cos(a),0,Z+1.05*Math.sin(a),pcvRange(.10,.24),pcvRange(.06,.14),.03);if(i%2)pcvMoss(X+.94*Math.cos(a+.25),.45,Z+.94*Math.sin(a+.25),.09,.05,.014);}
   const pad=(x,z,r,ry)=>{const g=new THREE.CircleGeometry(1,20,.14,TAU-.28);const P=g.attributes.position;for(let i=1;i<P.count;i++)P.setZ(i,.05);g.rotateX(-PI/2);g.scale(r,r,r);const c=pcvRange(.7,1.2);SB.add(kitColG(g,mtx(x,.383,z,0,ry),[.022*c,.055*c,.016*c],[.05*c,.10*c,.03*c],.1),M.leaf);};
   for(const [a,R,r] of [[.4,.58,.17],[.9,.42,.11],[1.5,.62,.13],[2.3,.52,.19],[3.2,.64,.12],[3.7,.44,.13],[4.4,.60,.17],[5.3,.55,.12],[5.8,.68,.10]])pad(X+R*Math.cos(a),Z+R*Math.sin(a),r,a*3);
   const Q=[];for(const [a,R,s,c] of [[1.2,.50,.085,'blush'],[2.75,.60,.10,'white'],[4.9,.52,.09,'pink']])kitBloom(Q,kitHeadM([X+R*Math.cos(a),.40,Z+R*Math.sin(a)],[.15,1,.1],s,a),'peony',c);for(const g of Q){const c=g.attributes.color;for(let i=0;i<c.array.length;i++)c.array[i]=c.array[i]**1.5*.42;SB.add(g,MATS.kitFlowerV);}
   PCV.floats=[];for(const [a,R] of [[.05,.40],[1.95,.38],[2.55,.33],[4.0,.66],[5.55,.36]]){const x=X+R*Math.cos(a),z=Z+R*Math.sin(a);pcvTurn('bronze',x,.372,z,[[0,0],[.035,0],[.045,.016],[.041,.016],[0,.008]],12);pcvCandle(x,.378,z,.035,.030,.5);PCV.floats.push([x,.43,z]);}
   lamp('pcvPool',X-.05,1.0,Z-.75);hitBox('Candles',X,.55,Z,2,.4,2,'lanterns');}
  // ---- the hoop of candles over it, hung a little crooked, half taken by ivy ----
  {const X=0,Z=.8,Y=2.62,tl=.05,H=(a,R,y)=>[X+R*Math.cos(a),y+tl*Math.cos(a)*R/.6,Z+R*Math.sin(a)];
   for(const [R,y,n] of [[.62,Y,11],[.36,Y+.34,6]]){for(let i=0;i<24;i++)pcvRod('iron',H(i*TAU/24,R,y),H((i+1)*TAU/24,R,y),.013,5);for(let i=0;i<n;i++){if(n===11&&i===4)continue;const p=H(i*TAU/n+.2,R,y);pcvTurn('iron',p[0],p[1]+.008,p[2],[[0,0],[.02,.004],[.045,.014],[.047,.022],[0,.012]],10);pcvCandle(p[0],p[1]+.018,p[2],pcvRange(.07,.16),.021,.42);}
     for(let i=0;i<4;i++){const p=H(i*TAU/4+.5,R,y);pcvRod('iron',p,[X,y+(R>.5?.34:.5),Z],.006,4);}}
   pcvRod('iron',[X,Y+.3,Z],[X,PCE+PCR-.04,Z],.012,6);
   for(let k=0;k<5;k++){const a=k*1.35,p=H(a,.62,Y),q=H(a+.7,.60,Y+.03);pcvVine([q,H(a+.35,.65,Y+.02),p,[p[0]*1.05,Y-.22,p[2]+.02],[p[0]*1.08,Y-.45-.12*(k%3),p[2]-.03]],26,.07);}
   lamp('pcvHoop',X,2.55,Z);}
  // ---- tea among the leaves: a settee looking across the pool ----
  {const ry=.806,c=Math.cos(ry),s=Math.sin(ry),at=(u,w)=>[-2.55+u*c+w*s,-2.85-u*s+w*c];
   {const g=new THREE.PlaneGeometry(2.3,2.0);SB.add(g,M.rug,mtx(-2.1,.009,-2.42,-PI/2,0,ry));}
   pcvSeat(-2.55,-2.85,ry,1.42);photoPut('cushion1',...(()=>{const [x,z]=at(.38,-.02);return [x,.575,z];})(),ry-.35,.8,{color:0x6e4a40});
   const [tx,tz]=at(.05,.95);pcvTable(tx,tz,.40);const T=.79,P=(u,w)=>[tx+u*c+w*s,tz-u*s+w*c];let p;
   p=P(-.05,-.23);if(!photoCup(SB,p[0],T,p[1],2.2,M.tea))pcvCup(p[0],T,p[1]);PCV.cup=[p[0],T+.06,p[1]];
   p=P(-.20,.02);photoPut('teapot',p[0],T,p[1],2.4,1,{color:0xcfc6b4});p=P(-.24,-.2);photoPut('sugar',p[0],T,p[1],1.1,1,{color:0xcfc6b4});
   p=P(.20,-.17);pcvBook(p[0],T,p[1],ry+.3,'burgundy');photoPut('specs',p[0],T+.054,p[1],ry+2.6,1);
   p=P(.10,.18);const f=photoCandles('candle3',p[0],T,p[1],ry+.3,.95,SB,null,0,.20);if(f)f.forEach(q=>PCV.flames.push([...q,1]));else pcvCluster(p[0],T,p[1],3,.06);lamp('pcvTea',p[0],1.34,p[1],'Candles');
   p=P(-.05,.27);photoPut('succulent',p[0],T,p[1],1,.6,{color:0xa08c76});
   // the gramophone nobody has wound since supper
   {const x=-1.62,z=-4.05,o=kitP(SB,x,0,z,.5);o(boxG(.42,.56,.42),M.plank,0,.28,0);o(boxG(.40,.16,.40),M.wood,0,.64,0);o(boxG(.43,.025,.43),M.wood,0,.725,0);o(cylG(.145,.145,.018,28),M.velvet,0,.749,0);o(cylG(.12,.12,.006,28),M.sole,0,.761,0);o(cylG(.04,.04,.007,16),M.burgundy,0,.762,0);
    const horn=[];for(let i=0;i<=12;i++){const t=i/12;horn.push([.018+.03*t+.24*t**4.2,t*.56]);}const hg=latheG(horn,18);const hm=new THREE.Matrix4().makeTranslation(x-.12,.93,z-.10).multiply(new THREE.Matrix4().makeRotationY(.55)).multiply(new THREE.Matrix4().makeRotationX(.72));M.horn=M.horn||stdMat('pcvhorn',{color:0x8a6a34,roughness:.36,metalness:.7,envMapIntensity:.9,side:THREE.DoubleSide},{noWet:true,key:'pcvPlain'});SB.add(hg,M.horn,hm);
    pcvRod('gilt',[x-.12,.93,z-.10],[x-.13,.78,z-.13],.014,8);pcvRod('gilt',[x-.12,.93,z-.10],[x+.02,.80,z+.03],.008,6);o(cylG(.02,.02,.03,10),M.gilt,.02,.785,.05);o(cylG(.006,.006,.12,6),M.gilt,.25,.63,.02,0,0,PI/2);colRect(x,z,.23,.23,.5,'gramophone');}
  }
  // ---- the potting bench: a collector's clutter by candlelight ----
  {const x=3.18,z0=-4.35,z1=-1.85,zc=(z0+z1)/2,T=.88;for(let i=0;i<4;i++)pcvBox('plank',2.92+i*.165,T-.02,zc,.155,.04,z1-z0);for(const z of [z0+.08,z1-.08,zc])for(const xx of [2.92,3.42])pcvBox('plank',xx,(T-.04)/2,z,.07,T-.04,.07);pcvBox('plank',3.17,.26,zc,.55,.03,z1-z0-.1);pcvBox('plank',2.88,T-.10,zc,.03,.11,z1-z0);colRect(3.18,zc,.36,1.27,0,'potting bench');
   // a Wardian case: a little planted world behind glass, lit from inside
   {const cz=-3.05,w=.40,d=.62,h=.36,B=T+.0;pcvBox('wood',x+.05,B+.05,cz,w+.05,.10,d+.05);for(const a of [-1,1])for(const b of [-1,1]){pcvRod('bronze',[x+.05+a*w/2,B+.1,cz+b*d/2],[x+.05+a*w/2,B+.1+h,cz+b*d/2],.008);pcvRod('bronze',[x+.05+a*w/2,B+.1+h,cz+b*d/2],[x+.05,B+.1+h+.17,cz+b*d/2],.008);}
    for(const a of [-1,1])pcvRod('bronze',[x+.05+a*w/2,B+.1+h,cz-d/2],[x+.05+a*w/2,B+.1+h,cz+d/2],.008);pcvRod('bronze',[x+.05,B+.1+h+.17,cz-d/2],[x+.05,B+.1+h+.17,cz+d/2],.010);for(const b of [-1,1])pcvRod('bronze',[x+.05-w/2,B+.1+h,cz+b*d/2],[x+.05+w/2,B+.1+h,cz+b*d/2],.006);
    pcvMoss(x+.05,B+.099,cz-.13,w*.36,d*.25,.05);pcvMoss(x+.05,B+.099,cz+.14,w*.36,d*.25,.04);photoPut('fernwild',x+.07,B+.11,cz-.12,.4,.36);photoPut('anth2',x-.0,B+.10,cz+.16,1,.2);photoPut('fernwild',x+.12,B+.11,cz+.2,2,.25);for(const [a,b] of [[-.09,-.2],[-.12,-.02],[.0,.02]])pcvTurn('ivory',x+.05+a,B+.12,cz+b,[[.006,0],[.005,.035],[.022,.036],[.017,.052],[0,.062]],10);pcvCandle(x-.03,B+.12,cz+.0,.04,.017,.34);}
   pcvCluster(3.02,T,-2.22,4,.11,.17);pcvCandle(3.38,T,-3.50,.22,.032,.5);pcvCandle(3.29,T,-3.62,.12,.026,.2);pcvCandle(2.98,T,-4.22,.06,.036);lamp('pcvBench',2.95,1.32,-2.75,'Candles');
   photoPut('claypot',3.30,T,-2.02,1,.62);photoPut('claypot',3.31,T+.085,-2.03,2.2,.58);photoPut('claypot',3.02,.275,-2.3,1,.9);photoPut('claypot',3.22,.275,-2.55,2,.75);photoPut('brasspot',3.16,.275,-3.1,0,.85);
   pcvBook(3.05,T,-3.62,1.35,'book');SB.add(pcvRB(.30,.012,.21,.004,2),M.paper,mtx(2.98,T+.008,-2.62,0,PI/2-.12));pcvBox('soil',2.98,T+.0155,-2.62,.19,.002,.003,0,-.12);
   pcvLeafAdd([2.96,T+.02,-2.64],[.6,.05,.7],.12,.7,[.05,.07,.02]);   // a leaf being pressed
   {const g=new THREE.TorusGeometry(.052,.006,6,24);SB.add(g,M.gilt,mtx(3.02,T+.03,-2.86,PI/2-.1));pcvRod('wood',[3.0,T+.028,-2.93],[2.96,T+.012,-3.05],.009,7);}   // the magnifier
   for(let i=0;i<5;i++){const jz=-4.27+i*.112,jx=3.36-(i%2)*.09,h=.12+.05*(i%3);pcvTurn(i%2?'glaze':'porcelainBlue',jx,T,jz,[[0,0],[.042,0],[.046,.01],[.046,h],[.030,h+.015],[.032,h+.03]],14);pcvTurn('caneDark',jx,T+h+.03,jz,[[.028,0],[.030,.022],[0,.024]],10);pcvBox('tag',jx-.047,T+h*.5,jz,.002,.045,.05);}
   for(let i=0;i<3;i++)pcvBox('soil',3.0+.05*i,T+.004,-2.42+.05*i,.05,.006,.04,0,i);photoPut('claypot',3.38,T,-2.45,2,.8,{color:0xb0a090});photoPut('calathea',3.38,T+.15,-2.45,1,.62);
   photoPut('bucket',2.66,0,-1.62,.6,.62);colCirc(2.66,-1.62,.15,'bucket');}
  // ---- a roll-top bath, too cracked to use, planted with ferns ----
  {const X=-2.72,Z=2.35,g=latheG([[0,0],[.20,.01],[.29,.08],[.335,.24],[.355,.42],[.385,.445],[.40,.47],[.385,.495],[.35,.485],[.325,.44],[0,.40]],30);g.scale(1,1,2.05);g.computeVertexNormals();SB.add(g,M.bath,mtx(X,.13,Z));{const s=new THREE.CircleGeometry(.33,26);s.rotateX(-PI/2);s.scale(1,1,2.05);SB.add(s,M.soil,mtx(X,.565,Z));}
   for(const a of [-1,1])for(const b of [-1,1]){pcvRod('bronze',[X+a*.16,.23,Z+b*.34],[X+a*.25,.05,Z+b*.46],.022,7);SB.add(new THREE.SphereGeometry(.032,8,6),M.bronze,mtx(X+a*.255,.032,Z+b*.468));}
   for(const [dz,s,id] of [[-.42,.62,'fernwild'],[.05,.75,'fernwild'],[.46,.6,'fernwild'],[-.18,.62,'anth2'],[.30,.7,'calathea']])photoPut(id,X+.03*Math.sin(dz*9),.57,Z+dz,dz*7,s,{color:0xd4d8c4});pcvMoss(X+.05,.565,Z-.1,.18,.18,.05);
   pcvRod('bronze',[X,.52,Z+.83],[X,.80,Z+.83],.014);pcvRod('bronze',[X,.80,Z+.83],[X,.80,Z+.66],.014);pcvRod('bronze',[X,.80,Z+.66],[X,.75,Z+.64],.016);for(const a of [-1,1])pcvRod('bronze',[X-.09*a,.72,Z+.83],[X,.72,Z+.83],.009);
   pcvCandle(X+.375,.62,Z-.30,.07,.026);pcvCandle(X+.37,.62,Z+.12,.045,.03);colRect(X,Z,.42,.84,0,'planted bath');lamp('pcvBath',-2.15,1.15,2.3);}
  // ---- the reading chair, turned to the one pane somebody wiped ----
  {SB.add(new THREE.PlaneGeometry(1.9,2.3),M.rug,mtx(2.35,.0095,3.75,-PI/2));pcvSeat(2.35,3.2,0,.86);pcvTable(2.98,4.12,.30);const T=.79,x=2.98,z=4.12;
   if(photoPut('tiffany',x+.10,T,z+.10,.3,.72,{grp:0})){halo(x+.1,T+.33,z+.1,.4,[1,.62,.30],0);}else pcvCandle(x+.1,T,z+.1,.2);lamp('pcvRead',x+.05,1.30,z,'Reading lamp');
   pcvBook(x-.12,T,z+.12,.2);pcvBook(x-.12,T+.054,z+.12,-.15,'burgundy');if(!photoCup(SB,x-.09,T,z-.12,-.9,M.tea))pcvCup(x-.09,T,z-.12);pcvCandle(x+.16,T,z-.13,.08,.026);
   // a stack of books that has given up on the shelf
   for(let i=0;i<6;i++)pcvBook(1.78+.012*Math.sin(i*4),.012+i*.054,2.85+.01*Math.cos(i*7),.3+.3*Math.sin(i*3),i%3===1?'burgundy':'book');pcvCandle(1.78,.336,2.85,.05,.03,.5);colCirc(1.78,2.85,.16,'books');}
  // ---- finds on the floor ----
  photoPut('camera',-1.55,0,4.55,PI*.86,.95)&&colCirc(-1.55,4.55,.28,'plate camera');
  photoPut('bucket',1.55,0,-1.05,.4,.72,{},{});colCirc(1.55,-1.05,.17,'drip bucket');PCV.drip=[[1.56,.30,-1.05]];
  {pcvBox('caneDark',.0,.006,4.75,1.3,.012,.72);pcvBox('mat',0,.012,4.75,1.2,.022,.62);for(let i=0;i<2;i++){const x=1.24+i*.17,zz=5.12+(i?.05:-.02);SB.add(roundBoxG(.11,.035,.29,.014,2),M.sole,mtx(x,.022,zz,0,i*.5));SB.add(roundBoxG(.10,.10,.265,.045,3),M.leather,mtx(x,.085,zz,0,i*.5));pcvTurn('boot',x,.136,zz-.06,[[.056,0],[.057,.04],[.049,.13],[.059,.22],[.064,.27],[.055,.28],[.047,.25]],14);}}
  {const ux=-1.28,z=5.2;pcvTurn('bronze',ux,0,z,[[0,0],[.13,0],[.17,.04],[.17,.52],[.19,.56],[.18,.59],[.15,.57],[.15,.08],[0,.08]],16);for(let i=0;i<2;i++){const x=ux+i*.08-.04;pcvRod('bronze',[x,.09,z],[x+.04,.85,z],.010);pcvTurn('umbrella',x,.13,z,[[.015,0],[.055,.16],[.06,.48],[.018,.60]],9);}colCirc(ux,z,.2,'umbrella stand');}
  // ---- a birdcage with the door open and a candle where the bird was ----
  {const X=1.95,Y=1.78,Z=1.75,R=.17;pcvTurn('bronze',X,Y,Z,[[0,0],[R,0],[R+.01,.012],[R,.03],[0,.03]],20);for(let i=0;i<16;i++){const a=i*TAU/16,c=Math.cos(a),s=Math.sin(a);if(i===5||i===6)continue;const q=[[R,.03],[R,.26],[R*.82,.36],[R*.45,.42],[0,.45]];for(let k=0;k<4;k++)pcvRod('gilt',[X+q[k][0]*c,Y+q[k][1],Z+q[k][0]*s],[X+q[k+1][0]*c,Y+q[k+1][1],Z+q[k+1][0]*s],.0028,3);}for(const y of [.14,.26])pcvRing('gilt',X,Y+y,Z,R,.0035,PI/2);
   pcvRod('bronze',[X,Y+.45,Z],[X,pcvRoof(X)-.03,Z],.004,4);pcvCandle(X,Y+.03,Z,.09,.03,.55);pcvVine([[X+.17,Y+.05,Z],[X+.12,Y+.20,Z+.12],[X-.03,Y+.33,Z+.16],[X-.10,Y+.42,Z+.02]],14,.05);}
  // ---- candles hung through the leaves, at all heights ----
  for(const [x,y,z] of [[-1.15,2.12,-1.55],[1.2,2.25,-2.1],[-2.35,2.28,.1],[2.3,2.18,.35],[-.95,2.35,2.75],[1.05,2.12,3.0],[-2.1,2.05,3.9],[.45,2.55,-1.1],[-.6,2.62,-3.3],[1.75,2.42,-3.7],[-2.75,2.32,-4.4],[2.75,2.1,4.75],[-.35,2.72,4.3],[2.9,2.35,-.6]])pcvHung(x,y,z);
  // ---- by the shut doors: a stepladder of pots and lights ----
  {const X=1.75,Z=-5.02;for(let i=0;i<3;i++){pcvBox('plank',X,.30+i*.32,Z-.02+(-.16*i)+.18,.78-.06*i,.03,.20);}for(const s of [-1,1]){pcvRod('plank',[X+s*.38,0,Z+.30],[X+s*.30,1.02,Z-.22],.02,5);pcvRod('plank',[X+s*.38,0,Z-.30],[X+s*.30,1.02,Z-.22],.02,5);}
   photoPut('succulent',X-.24,.317,Z+.17,0,.9,{color:0xa08c76});pcvCandle(X+.02,.317,Z+.20,.10,.032);photoPut('claypot',X+.22,.317,Z+.17,1,.55);photoPut('succulent',X+.18,.637,Z,2,.75,{color:0xa08c76});pcvCandle(X-.18,.637,Z+.02,.14,.03);pcvCandle(X-.09,.637,Z,.06,.025);photoPut('fernwild',X,.97,Z-.16,1,.5);colRect(X,Z,.42,.34,0,'plant ladder');lamp('pcvEntry',X-.45,1.25,Z+.55);}
  pcvLantern(-1.32,0,-4.75,.4,1.15);
  // candles standing on the sills among the plants, and guttered ones on the floor by the kerbs
  for(const [x,z] of [[-3.66,-.2],[-3.66,1.2],[-3.66,4.1],[3.66,-.9],[3.66,.7],[3.66,2.1],[3.66,-1.35],[-3.66,-3.6],[-3.66,-1.7],[-2.2,5.56],[1.5,5.56],[3.2,5.56]]){pcvCandle(x,.67,z,pcvRange(.07,.2),pcvRange(.024,.034),.5);if(pcvRand()<.6)pcvCandle(x+(Math.abs(x)>3.6?0:.09),.67,z+(Math.abs(x)>3.6?.09:0),pcvRange(.04,.1),.026,.34);}
  for(const [x,z] of [[-2.33,.15],[2.40,.95],[2.42,-1.0],[-2.28,4.1]])pcvCluster(x,0,z,3,.08,.10);
}
function pcvPlants(){const M=PCV.m;
  // raised beds behind a mossy kerb
  const bed=(x0,x1,z0,z1)=>{const sx=x0<0?1:-1,f=sx>0?x1:x0;pcvBox('stone',f,.10,(z0+z1)/2,.10,.20,z1-z0);for(const z of [z0,z1])pcvBox('stone',(x0+x1)/2,.095,z,x1-x0-.1,.19,.09);pcvBox('soil',(x0+x1)/2,.075,(z0+z1)/2,x1-x0-.1,.15,z1-z0-.09);colRect((x0+x1)/2,(z0+z1)/2,(x1-x0)/2+.04,(z1-z0)/2+.04,0,'bed');
    for(let i=0;i<(z1-z0)*5;i++)pcvMoss(pcvRange(x0+.1,x1-.1),.145,pcvRange(z0+.1,z1-.1),pcvRange(.06,.18),pcvRange(.06,.18),.035);for(let i=0;i<(z1-z0)*2.2;i++)pcvMoss(f,.195,pcvRange(z0,z1),.05,pcvRange(.06,.2),.014);};
  bed(-3.56,-2.62,-.75,1.35);bed(-3.56,-2.55,3.35,5.40);bed(2.70,3.56,-1.25,2.05);
  const C={color:0xd2d6c0},put=(id,x,y,z,s,cl)=>photoPut(id,x,y,z,x*7+z*3,s,C,{cluster:cl});
  for(const [id,x,z,s] of [['calathea',-2.86,-.45,1.0],['fernwild',-2.85,.05,.95],['anth2',-2.92,.55,1.05],['calathea',-2.84,1.05,.95],['fernwild',-3.3,.3,1.05],['anth1',-3.28,.95,.85]])put(id,x,.15,z,s,'plW');
  for(const [id,x,z,s] of [['fernwild',-2.8,3.65,.9],['calathea',-2.78,4.15,1.05],['anth2',-2.82,4.65,1.1],['fernwild',-2.82,5.1,.9],['anth1',-3.22,4.0,.85],['calathea',-3.25,5.05,1.2]])put(id,x,.15,z,s,'plN');
  for(const [id,x,z,s] of [['anth2',2.95,-1.0,1.05],['calathea',2.95,-.45,1.0],['fernwild',2.93,.05,.95],['calathea',2.95,.62,1.1],['anth1',3.22,.15,.85],['fernwild',2.95,1.15,1.0],['anth2',2.95,1.68,1.1],['fernwild',3.3,-.75,1.0]])put(id,x,.15,z,s,'plE');
  const pots=[['anth1',-3.12,-4.72,.42,.30,1.0,'plS'],['calathea',-2.35,-4.95,.40,.24,1.1,'plS'],['fernwild',-3.28,-1.35,.46,.24,.95,'plS'],['anth2',-3.32,-3.85,.50,.24,1.0,'plS'],['fernwild',2.55,-4.95,.40,.24,1.0,'plS'],['calathea',3.22,-5.05,.5,.25,1.15,'plS'],['anth2',3.30,2.62,.42,.22,1.0,'plE'],['calathea',1.45,4.72,.34,.20,.85,'plN'],['fernwild',3.25,5.10,.5,.24,1.1,'plN']];
  for(const [id,x,z,h,r,s,cl] of pots){pcvPot(x,0,z,r,h,z<-4.8?'glaze':'pot');put(id,x,h*.88,z,s,cl);colCirc(x,z,r,'pot');pcvMoss(x+r*.8,0,z,.09,.12,.03);}
  if(photoPut('fern',3.28,0,3.30,2,1.05,C,{cluster:'plE'}))colCirc(3.28,3.30,.3,'fern');if(photoPut('fern',-2.1,0,-4.45,1,.9,C,{cluster:'plS'}))colCirc(-2.1,-4.45,.26,'fern');
  // ferns in mossy baskets, hung low through the middle of the house, and pots crowding the pool
  for(const [x,y,z,q,cl] of [[-1.45,2.02,-1.95,.95,'plS'],[1.42,1.98,-3.1,.9,'plS'],[1.55,2.06,-.35,.85,'plE'],[-1.5,2.0,2.55,.95,'plW'],[1.3,2.1,3.0,.85,'plN'],[-.55,2.5,-4.6,.8,'plS']]){pcvTurn('weave',x,y,z,[[0,0],[.08,.01],[.17,.08],[.21,.17],[.20,.18],[0,.16]],12);pcvMoss(x,y+.155,z,.15,.15,.04);photoPut('fernwild',x,y+.13,z,x*3,q,C,{cluster:cl});photoPut('fernwild',x,y+.17,z,x*3+1.5,q*.6,C,{cluster:cl});
    for(let i=0;i<3;i++){const a=i*TAU/3;pcvRod('bronze',[x+.2*Math.cos(a),y+.17,z+.2*Math.sin(a)],[x,y+.62,z],.0025,3);}pcvRod('bronze',[x,y+.62,z],[x,pcvRoof(x)-.03,z],.003,3);for(let i=0;i<4;i++){const a=i*1.7+x;pcvVine([[x+.17*Math.cos(a),y+.15,z+.17*Math.sin(a)],[x+.24*Math.cos(a),y+.05,z+.24*Math.sin(a)],[x+.25*Math.cos(a+.2),y-.2-.08*i,z+.25*Math.sin(a+.2)]],12,.055);}}
  for(const [id,x,z,h,r2,q,cl] of [['calathea',-1.38,.05,.30,.18,.85,'plW'],['fernwild',-1.42,1.55,.24,.16,.7,'plW'],['anth2',1.40,1.75,.32,.18,.8,'plE'],['calathea',.98,-3.95,.36,.20,.95,'plS'],['fernwild',-.98,-3.35,.26,.17,.75,'plS']]){pcvPot(x,0,z,r2,h);put(id,x,h*.88,z,q,cl);colCirc(x,z,r2,'pot');pcvMoss(x,0,z+r2*.8,.12,.09,.03);}
  // the tall ones: they close over your head
  pcvPalm(-3.22,.12,-.15,2.0,1.55,12,.42);pcvPalm(3.24,.12,.95,2.1,1.5,12,-.45);pcvPalm(-3.1,.12,4.45,2.05,1.45,11,.4);pcvPalm(3.2,.36,-5.0,1.7,1.4,10,-.4);pcvPalm(-3.15,.36,-4.72,1.75,1.4,10,.45);
  pcvTreeFern(3.18,.12,-.62,1.35,1.75,'plE');pcvTreeFern(-3.15,.12,1.0,1.25,1.6,'plW');pcvTreeFern(-3.1,.12,3.72,1.15,1.5,'plN');
  // vines along the ties and down the posts
  for(const z of [-2.4,.8,4])for(const s of [-1,1])for(let k=0;k<3;k++){const x=s*(3.35-k*.62),l=.35+.45*pcvRand();pcvVine([[s*3.55,PCE+.05,z],[x+s*.2,PCE+.06,z+.02],[x,PCE+.0,z],[x-s*.05,PCE-l*.5,z+.05],[x-s*.03,PCE-l,z]],20+Math.round(l*22),.08);}
  for(const [x,z] of [[-.9,-3.9],[.8,-3.2],[1.6,1.9],[-1.5,2.1],[-.4,3.5],[2.2,-1.4],[-1.9,-1.4]]){const t=pcvRoof(x)-.05,l=.5+.6*pcvRand();pcvVine([[x+.4,pcvRoof(x+.4)-.05,z-.3],[x+.15,t,z-.1],[x,t-.1,z],[x-.05,t-l*.5,z+.05],[x,t-l,z]],34,.085);}
  // moss in the corners, labels in the beds
  for(let i=0;i<44;i++){const s=i%2?1:-1,e=i%4<2;pcvMoss(e?s*pcvRange(3.3,3.52):pcvRange(-3.5,3.5),0,e?pcvRange(-5.4,5.4):s*pcvRange(5.28,5.42),pcvRange(.05,.22),pcvRange(.05,.2),.025);}
  for(const [x,z,r] of [[-2.70,.3,1.4],[-2.68,.85,1.8],[-2.66,4.4,1.5],[2.80,-.2,-1.4],[2.82,.9,-1.7],[2.8,1.45,-1.5]])pcvTag(x,z,r,.12);
}
function pcvOutside(){const M=PCV.m;
  { const [hc,hg]=kitCv(128,128);hg.fillStyle='#2f4722';hg.fillRect(0,0,128,128);
    for(let i=0;i<900;i++){const x=pcvRange(0,128),y=pcvRange(0,128),r=pcvRange(1,3.2),k=pcvRand();hg.fillStyle=k<.35?'rgba(16,30,13,.6)':k<.75?'rgba(74,104,48,.55)':'rgba(120,140,78,.45)';hg.beginPath();hg.ellipse(x,y,r,r*.7,pcvRange(0,3),0,TAU);hg.fill();}
    M.hedge=stdMat('pcvhedge',{color:0xdfe8cc,roughness:.9,envMapIntensity:0,map:pcvRep(hc),tile:.45},{noWet:true,key:'pcvPlain'});
    for(const sd of [-1,1])for(const x of [-1.42,1.42])for(const [z0,z1] of [[6.7,8.5],[9.5,13.8],[14.0,20.4]]){const h=.52+pcvRange(-.03,.03);SB.add(pcvRB(.46,h,z1-z0,.09,2),M.hedge,mtx(x,-.30+h/2,sd*(z0+z1)/2));} }
  function lawn(x0,z0,x1,z1){const g=new THREE.PlaneGeometry(x1-x0,z1-z0),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(x0+u.getX(i)*(x1-x0))/5,(-z1+u.getY(i)*(z1-z0))/5);SB.add(g,M.lawn,mtx((x0+x1)/2,-.30,(z0+z1)/2,-PI/2));}
  lawn(-90,-90,-1.1,90);lawn(1.1,-90,90,90);lawn(-1.1,-90,1.1,-22);lawn(-1.1,-5.7,1.1,5.7);lawn(-1.1,22,1.1,90);
  for(const side of [-1,1]){const p=new THREE.PlaneGeometry(2.2,16.3),u=p.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1.5,u.getY(i)*11);SB.add(p,M.flags,mtx(0,-.30,side*13.85,-PI/2));
    for(const x of [-1.62,1.62]){const z=side*9;pcvBox('ostone',x,-.22,z,.72,.16,.72);pcvBox('ostone',x,.15,z,.52,.58,.52);pcvBox('ostone',x,.47,z,.66,.08,.66);
      if(photoPut('woodlantern',x,.51,z,x+side,1)){pcvFlame(x,.64,z,1.3,1.0);const g=cylG(.03,.032,.12,8);SB.add(g,M.wax,mtx(x,.58,z));}else pcvCandle(x,.51,z,.2,.04,1);}}
  // the trees: Ollie's own cut-outs, clean edged (the old willows kept a pale rim of their white backdrop: that was the thick outline)
  const T=artHas('trees')?(PCV.artT=[]):null,K=['oak','chestnut','linden','plane','birch'];if(T)for(const [n,r,h0,h1,only] of [[13,13,4,6.5],[20,20,8,12],[26,31,10,15],[34,52,11,16],[22,17,2.2,3.4,'hornbeam']])for(let i=0;i<n;i++){const a=(i+pcvRange(.1,.8))*TAU/n,x=Math.cos(a)*r,z=Math.sin(a)*r+(r<20?Math.sign(Math.sin(a))*3:0);if(Math.abs(x)<(z>0?(r>20?0:4):3)&&(z>0||r<20))continue;if(z>14&&z<30&&Math.abs(x)<9.5)continue;T.push({n:only||K[(i*7+n)%5],x,y:-.32,z,h:pcvRange(h0,h1),flip:i%2===1,c:.62});}
  const pts=[];let x=9,y=24,z=39;for(let i=0;i<10;i++){let xx=x+pcvRange(-1.5,1.5),yy=y-1.85;pts.push(x,y,z,xx,yy,z);if(i===2||i===5)pts.push(x,y,z,x+3,y-3,z);x=xx;y=yy;}
  const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));PCV.bolt=new THREE.LineSegments(geom,new THREE.LineBasicMaterial({color:0xd0e3ff,transparent:true,opacity:0,depthWrite:false}));scene.add(PCV.bolt);
  // ---- small live things ----
  pcvBuildFlames();PCV.steam=[kitSteam(PCV.cup,{w:.07,h:.17})];
  // the pool's water: black, holding the candles upside down (it reads the same picture of the room as the outside of the glass)
  {const g=new THREE.CircleGeometry(.825,40);g.rotateX(-PI/2);const m=new THREE.ShaderMaterial({uniforms:{...PCV.gi,uF:{value:PCV.floats.map(p=>new THREE.Vector3(...p))},uK:{value:1}},vertexShader:'varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
     fragmentShader:`uniform samplerCube tIn;uniform float uTime,uK;uniform vec3 uWarm,uF[5];varying vec3 vW;void main(){vec3 d=normalize(vW-cameraPosition);vec2 p=vW.xz;float t=uTime;vec2 q=p-vec2(.35,1.2);float rr=length(q),dr=fract(t*.31)*1.6;float ring=sin((rr-dr)*70.)*exp(-pow((rr-dr)*16.,2.))*(1.-dr/1.6);
       vec3 n=normalize(vec3(.010*sin(p.x*21.+t*1.1)+.008*sin(p.y*33.-t*1.6)+.05*ring*q.x/max(rr,.05),1.,.010*sin(p.y*19.-t*.9)+.008*sin(p.x*29.+t*1.4)+.05*ring*q.y/max(rr,.05)));vec3 r=reflect(d,n);r.y=abs(r.y);
       vec3 o=vW-vec3(0.,2.1,0.),b=vec3(3.4,2.,5.2),t3=(sign(r)*b-o)/(r+vec3(1e-4));float k=min(t3.x,min(t3.y,t3.z));vec3 h=vW+r*k-vec3(0.,1.55,-1.2);float f=.05+.95*pow(1.-max(-d.y,0.),4.);vec3 c=vec3(.0035,.0060,.0040)+textureLod(tIn,h,1.2).rgb*f*.8;
       for(int i=0;i<5;i++){vec3 l=uF[i]-vW;float a=dot(l,r)/length(l);c+=uWarm*uK*(1.6*smoothstep(.9985,.99985,a)+.10*smoothstep(.93,1.,a))*(.25+f);}
       gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}`});m.name='pcvWater';PCV.water=new THREE.Mesh(g,m);PCV.water.position.set(0,.375,.8);PCV.water.name='pcvWater';PCV.water.userData.noEnv=true;scene.add(PCV.water);STATS.draws++;}
  // the leak over the bucket, and moths round the hoop
  {const g=new THREE.SphereGeometry(.007,6,5);g.scale(1,1.8,1);PCV.drop=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x8a7a60}));PCV.drop.position.set(0,-9,0);PCV.drop.userData.noEnv=true;scene.add(PCV.drop);
   const N=9,mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));const mm=new THREE.PointsMaterial({color:0xcaa878,size:.018,transparent:true,opacity:.85,depthWrite:false});PCV.moths=new THREE.Points(mg,mm);PCV.moths.frustumCulled=false;scene.add(PCV.moths);}
}
function pcvLife(dt){const t=ENV.time;for(const s of PCV.steam||[])s.update(dt);
  if(PCV.moths){const p=PCV.moths.geometry.attributes.position;for(let i=0;i<p.count;i++){const k=i*2.4,w=1.1+.23*i,R=.42+.3*Math.sin(t*.7+k)+.1*Math.sin(t*5+k);if(i<6)p.setXYZ(i,R*Math.cos(t*w+k),2.78+.22*Math.sin(t*1.9+k*2),.8+R*Math.sin(t*w+k));else p.setXYZ(i,1.95+R*.5*Math.cos(t*w+k),1.95+.15*Math.sin(t*2.3+k),1.75+R*.5*Math.sin(t*w+k));}p.needsUpdate=true;}
  if(PCV.drop){const wet=ENV.rain>.2,T=2.6,u=(t%T),top=pcvRoof(1.56)-.05,bot=.28,fall=Math.sqrt(2*(top-bot)/9.8);if(!wet)PCV.drop.position.y=-9;else{const y=top-4.9*u*u;PCV.drop.position.set(1.56,y>bot?y:-9,-1.05);const n=Math.floor((t-fall)/T);if(n!==PCV.dripN){PCV.dripN=n;PCV.plink=true;}}}}
// ---------- light, weather, sound ----------
const PCV_FL=(t,s)=>1+.075*Math.sin(t*2.3+s*5)*Math.sin(t*1.1+s)+.05*Math.sin(t*7.9+s*11)+.035*Math.sin(t*13.7+s*3);
function pcvEnv(el,sd,dt){
  pcvGardenLast();
  const U=SHU,t=ENV.time,night=sstep(5,-7,el),dim=ENV.tdn||0,wet=clamp(ENV.rain,0,1),on=ENV.sw.lanterns?1:0,O=PCV.onv=PCV.onv===undefined||SCENV.QA?on:lerp(PCV.onv,on,Math.min(1,(dt||.016)*2.5));
  if(t>PCV.next&&wet>.6){PCV.strike=t;PCV.next=t+pcvRange(27,53);PCV.thunder=t+pcvRange(2.1,5.5);}
  const age=t-(PCV.strike===undefined?-100:PCV.strike),flash=age>=0&&age<.75?(Math.exp(-age*9)+.7*Math.exp(-Math.abs(age-.22)*16))*.55:0;
  PCV.flash=flash;U.uFlash.value=Math.max(U.uFlash.value,flash*.75);if(PCV.bolt)PCV.bolt.material.opacity=Math.min(1,flash*1.6);
  if(wet>.1)U.uCloud.value=Math.max(U.uCloud.value,.98*wet);
  // the grade: deep shadows leaning to green, warm lights
  U.uGrOn.value=1;U.uGrLift.value.set(-.004,.001,.002);U.uGrGain.value.set(1.02,1,.95);U.uGrGam.value.set(1,1.01,1);U.uGrSat.value=1.02;U.uGrCon.value=1.05;
  renderer.toneMappingExposure=(.90+.44*night)*(1-.05*dim);
  // the light that comes through the mist: grey-green and weak by day, a breath of blue by night
  const day=1-night;hemi.color.setRGB(.47-.01*day+flash*.4,.51+.03*day+flash*.4,.47+.05*day+flash*.45);hemi.groundColor.setRGB(.10,.085,.055);hemi.intensity=.36+.40*day*day+.05*day+.55*flash;
  U.uAmbCol.value.copy(hemi.color).multiplyScalar(hemi.intensity*.88+.05);sunLight.intensity=sunLight.intensity*.10*day+flash*.5;
  const lv=O*(.62+.38*night)*(1-.22*dim);
  const seat={pcvTea:1,pcvPool:2,pcvHoop:3,pcvBench:4,pcvBath:5,pcvRead:6,pcvEntry:7};let i=0;const G=PCV.gu;
  for(const p of PLIGHTS){const f=PCV_FL(t,seat[p.k]||0),far=p.k==='pcvTea'||p.k==='pcvRead'?1:1-.35*dim;p.L.intensity=p.mult*lv*f*far;if(G&&i<5){const v=G.uL.value[i++],q=p.L.position;v.set(q.x,q.y,q.z,lv*f*far*Math.min(1.1,p.mult*.42));}}
  if(PCV.m.wax)PCV.m.wax.emissiveIntensity=.55*lv;if(PCV.m.lamp)PCV.m.lamp.emissiveIntensity=lv;if(PCV.fu)PCV.fu.uK.value=O*(1-.2*dim);if(PCV.flameMesh)PCV.flameMesh.visible=O>.02||!PCV.done;
  U.uLightOn.value.set(lv*.9,lv,0,0);HALO_GRP.value.set(O*(.30+.24*night)*(1-.2*dim)*PCV_FL(t,9),O*.4,0,0);
  if(G){G.uWet.value=wet;G.uFl.value=flash;const k=.062+.33*day*day+.05*day;G.uMilk.value.setRGB(.62*k+.012*O,.78*k+.010*O,.84*k+.008*O);PCV.gi.uGlow.value=.085*O*(.6+.4*night);if(PCV.water)PCV.water.material.uniforms.uK.value=O;}
  pcvLife(dt||.016);
  if(PCV.back&&!PCV.noCap)pcvCapture(el);
}
function pcvSound(c,loop){
  function layer(buffer,type,hz,q){
    const f=c.createBiquadFilter(),g=c.createGain();f.type=type;f.frequency.value=hz;f.Q.value=q;g.gain.value=0;
    loop(buffer).connect(f);f.connect(g);g.connect(SND.amb);return g.gain;
  }
  // a drip has a place: the bucket by the pool
  const pan=sndPanner(1.56,.3,-1.05,1);pan.connect(SND.amb);
  PCV.audio={c,pan,roof:layer(SND.noise,'bandpass',1900,.65),rain:layer(SND.pink,'lowpass',720,.65),wind:layer(SND.pink,'bandpass',230,.9),rumble:layer(SND.pink,'lowpass',100,.8),hiss:layer(SND.noise,'highpass',5200,.4)};
}
function pcvPlink(a,t){const o=a.c.createOscillator(),g=a.c.createGain(),f=880+Math.random()*420;o.type='sine';o.frequency.setValueAtTime(f*.72,t);o.frequency.exponentialRampToValueAtTime(f*1.5,t+.045);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.004);g.gain.exponentialRampToValueAtTime(.0004,t+.32);o.connect(g);g.connect(a.pan);o.start(t);o.stop(t+.36);}
function pcvSoundUpdate(t){
  const a=PCV.audio;if(!a)return;const gust=.78+.15*Math.sin(t*.41)+.07*Math.sin(t*1.27);
  const wet=clamp(ENV.rain,0,1),out=sstep(PCZ-.3,PCZ+1,Math.abs(camera.position.z)),door=sstep(7,0,Math.hypot(camera.position.x,camera.position.z-PCZ));
  SND.rainG.gain.setTargetAtTime(.030*wet*(1+3.2*out+1.2*door),t,.3);a.roof.setTargetAtTime(.115*gust*wet*(1-.75*out),t,.4);a.rain.setTargetAtTime(.13*gust*wet*(1+.8*out+.3*door),t,.5);a.wind.setTargetAtTime(.055*gust*wet,t,.7);
  a.hiss.setTargetAtTime(ENV.sw.lanterns?.0016*(1-out)*(1+.8*Math.sin(t*9.1)*Math.sin(t*3.3)):0,t,.05);
  if(PCV.plink){PCV.plink=false;pcvPlink(a,t+.01);}
  if(PCV.thunder>=0&&ENV.time>=PCV.thunder){PCV.thunder=-1;a.rumble.cancelScheduledValues(t);a.rumble.setValueAtTime(.001,t);a.rumble.linearRampToValueAtTime(.22,t+.55);a.rumble.exponentialRampToValueAtTime(.025,t+3.6);a.rumble.exponentialRampToValueAtTime(.001,t+7);}
}
function pcvSpots(){return [
  {id:'pcv-entrance',name:'The Palm Court',cap:'A plant collector’s hothouse, 1895. Rain on the glass, and every candle lit.',p:[0,-4.35],look:[0,1.55,2.4]},
  {id:'pcv-tea',name:'Tea among the ferns',cap:'A wicker settee under the palms. The tea is still warm, the gramophone has run down.',p:[-2.55,-2.85],y:1.32,look:[0,1.18,.55],seat:true,walk:[-1.05,-3.0],cut:true},
  {id:'pcv-bench',name:'The potting bench',cap:'Seed jars, a leaf being pressed, and a small forest kept under glass.',p:[1.95,-2.85],look:[3.25,1.02,-2.95]},
  {id:'pcv-roof',name:'Under the vault',cap:'Candles on an iron hoop, moths, and the storm running over the glass.',p:[-.25,-1.15],look:[0,3.0,.9]},
  {id:'pcv-read',name:'The wiped pane',cap:'Somebody has rubbed the mist from one pane. The house is out there, with its lamps lit.',p:[2.35,3.2],y:1.32,look:[2.32,1.24,5.6],seat:true,walk:[1.35,3.7],cut:true},
  {id:'pcv-doors',name:'The garden doors',cap:'The doors stand open to the storm. Step down onto the path and into the rain.',p:[0,3.55],look:[0,1.55,12]},
  {id:'pcv-garden',name:'In the rain',cap:'Out on the garden path, the glasshouse glows like a lantern.',p:[0,12.2],look:[0,1.95,0]}
];}
function pcvPlan(){const [cv,g]=kitCv((PLAN.x1-PLAN.x0)*PLAN.ppm,(PLAN.z1-PLAN.z0)*PLAN.ppm);g.fillStyle='#24332a';g.fillRect(0,0,cv.width,cv.height);g.scale(PLAN.ppm,PLAN.ppm);g.translate(-PLAN.x0,-PLAN.z0);g.fillStyle='#8a806c';g.fillRect(-1.1,PCZ,2.2,14);g.fillStyle='#9a8f78';g.fillRect(-PCX,-PCZ,2*PCX,2*PCZ);g.fillStyle='#46603f';for(const r of COLL.circ){g.beginPath();g.arc(r.x,r.z,r.r,0,TAU);g.fill();}g.fillStyle='#6f5338';for(const r of COLL.rect){g.save();g.translate(r.x,r.z);g.rotate(-r.rot);g.fillRect(-r.hw,-r.hd,r.hw*2,r.hd*2);g.restore();}g.fillStyle='#1d3a3a';g.beginPath();g.arc(0,.8,.82,0,TAU);g.fill();PLAN.img=cv;return cv;}
function pcvStart(){
  setMode('walk');const s=pcvSpots()[0];WALK.x=s.p[0];WALK.z=s.p[1];WALK.y=1.6;[WALK.yaw,WALK.pitch]=yawPitchOf(poseOf(s).q);WALK.seat=null;TOUR.i=0;
  ENV.sunset=null;ENV.hour=21;ENV.rate=0;if(typeof uiTime==='function')uiTime();
}
defineLoc({
  id: 'conservatory', name: 'The Palm Court', short: 'A candlelit Victorian hothouse in a thunderstorm', brand: 'The Palm Court', title: 'The Palm Court · 1895',
  blurb: 'A plant collector’s hothouse on a night of summer storms. Palms close overhead, a hundred candles burn round a black lily pool, and rain runs down the misted glass. Sit with the tea among the ferns, poke about the potting bench, or look out through the one pane somebody has wiped.',
  lat:51.2,lon:-.6,tz:1,bearing:180,doy:223,startHour:21,morningHour:9,weather:'rain',exposure:1,quiet:true,
  site:{x0:-3.9,z0:-5.8,x1:3.9,z1:5.8},nav:{x0:-3.9,z0:-5.8,res:.10,nx:78,nz:252,R:.22},plan:{x0:-4.3,z0:-6.4,x1:4.3,z1:19.4},
  spotIds: ['pcv-entrance','pcv-tea','pcv-bench','pcv-roof','pcv-read','pcv-doors','pcv-garden'],
  surfaceY:(x,z)=>{const a=Math.abs(z);return a<5.9?0:a<6.25?-.15:-.30;},walkable:(x,z)=>(Math.abs(x)<3.5&&Math.abs(z)<5.35)||(Math.abs(x)<.92&&z>0&&z<18.8),
  stages:[['Loading photographic materials',4,pcvPhotos],['Lighting the candles',5,()=>{genWaterNormal();genWoodFine();genStucco();genFabric();genFoliage();genBark();genLabels();makeMaterials();PCV.flames=[];PCV.leaves=[];PCV.done=false;PCV.key='';PCV.job=null;pcvMat();}],
    ['Raising the glasshouse',9,pcvShell],['Arranging the finds',6,pcvFurniture],['Planting the hothouse',8,pcvPlants],['Gathering the storm',4,pcvOutside]],
  start:pcvStart,spots:pcvSpots,tourDwell:20,seats:()=>[{id:'main',label:'Tea among the ferns',spot:'pcv-tea'},{id:'reading',label:'The wiped pane',spot:'pcv-read'}],
  walkHint:'Drag to look up into the palms, tap the floor to wander, or tap a candle to put them all out.',
  turnDown:{el0:-9,el1:-14,msg:'Some of the candles have burnt low.'},
  groupNames:{string:'Roof lights',lanterns:'Candles',barlamps:'Reading lights'},
  music:'none',ambience:'conservatory',soundInit:pcvSound,soundUpdate:pcvSoundUpdate,
  plights:[['pcvPool',5.2,0,1.75,0xff9a4a],['pcvHoop',6.5,0,1.89,0xffa050],['pcvTea',3.6,0,1.47,0xffa552],['pcvBench',4.0,0,1.61,0xff9a4a],['pcvRead',3.8,0,1.47,0xffaa5c]],
  envPost:pcvEnv,qaKeys:[['entrance',[0,-4.35]],['bench',[1.95,-2.85]],['west',[-1.7,.8]],['doors',[0,4.3]],['garden',[0,12]],['tea',[-1.05,-3.0]],['read',[1.35,3.7]]],
  qaWalk:[0,-4.35],rainCover:()=>[-PCX,-PCZ,PCX,PCZ,4.4],planImage:pcvPlan,sceneEnv:true,sceneEnvY:1.5,sceneEnvX:0,sceneEnvZ:-1.2,shadowR:9,lightsEl:90,recenterYaw:0,
  timeChips:[['now','As it is'],['afternoon','Stormy afternoon'],['dusk','Storm at dusk'],['night','Midnight storm']],
  timeMap:{afternoon:15.5,dusk:21,night:23.5},xrTimes:()=>[['Stormy afternoon',15.5],['Storm at dusk',21],['Midnight storm',23.5]]
});
