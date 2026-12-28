// The Palm Court, 1895. Metres; +Z looks towards the fanlight and garden.
// v85 budget: one animated glass surface, three point lights, no interior rain particles.
// Round 7: real Round 6 review 49868988116 artifact 17034748402, all 45 panels inspected.
// Budget PASS .86/.76/.78, max 221188 triangles, 58 calls, 6 lights, errors none.
// QA 49869011556: 7 candidates (6 back-face, 1 floor repeat); 2 seated tourClip hits, no blocked routes.
// Entrance: clear vault but rigid rows, orange fruit still present despite lemon:false; floor graphic dominates.
// Tea: walnut and cup improved, foliage still angular, cushion pattern large, black garden at night.
// Roof: rain clear, chandelier looks boxy, night vault dark. Reading: orchid and books legible, orange fruit distracting.
// Doors: path and windows visible, mat reads as wood, dark lawn gap. Riad/Eiffel sunset references show richer
// material contrast and near-field layering. Eiffel night unavailable (reference retry cancelled).
// Round 7 replaces repetitive fruit shrubs with opaque botanical foliage, adds stone trim and a proper mat,
// and adjusts night contrast without additional point lights or transparency. Requires fresh renders.
// Round 6 refinement: Round 5 real review 49861917159, artifact 17032308900, all 45 panels inspected.
// PASS 0.89 entrance / 0.74 tea / 0.77 reading; 305408 triangles, 57 calls, six lights, zero browser errors.
// QA 49861938846 artifact 17028504674: 19 candidates, 30/30 face and 5/5 floor views; zfight no flagged groups.
// 12 pot support proxies (10mm), 6 back-face candidates, 1 patterned-floor repeat. No blocked/unreachable routes.
// Seatprobe actual table edge .35m tea/.40m reading, eye .745m above cushion; first hit is seat, not table.
// Entrance: richer greenery but rigid procession and bright orange fruit; down pattern dominates.
// Tea: porcelain/table read well; down wood grain too busy and damask too large; behind repeated citrus.
// Roof: rain and chandelier clear at all times; underside dark, floor repeats; avoid another glass layer.
// Reading: orchid welcome, book stack too plain; behind citrus fruit dominates.
// Doors: believable rain and house lights; dark lawn below trees and mat look flat.
// Round 6: reclaim tessellation budget; differentiate planting, reduce fruit, improve wood and upholstery,
// ground planters, close open basket/stand rims, add low exterior planting. Changes require new review.
// Round 5 artistic pass: Round 4 run 49821130950 / artifact 17013171467 reviewed all 45 panels.
// PASS 0.66 entrance / 0.54 tea / 0.57 reading; max 199360 triangles, 50 calls, six lights; no browser errors.
// QA 49821166047: 13 diagnostic candidates, no flagged coplanar zfight, no blocked/unreachable routes.
// Reference run 49821198213: Riad three sheets and Eiffel afternoon/sunset available, Eiffel night missing.
// Reference critique: the Riad has layered silhouettes, varied ornament, believable surfaces and pools of light;
// the Eiffel suite makes furnishings legible through curved profiles, texture and closely arranged objects.
// Palm Court: entrance still too straight and empty; tea has flat blocky furniture and weak porcelain;
// roof is legible but lacks botanical canopy; reading nook needs coherent upholstery and close foliage;
// doors have a flat lawn and sparsely planted garden. Night has good warmth but lacks contrast in the near field.
// Design budget: preserve six lights/one glass layer and seat/collision geometry; spend on opaque hero detail.
// Round 5 is not validated until new review/diagnostics.
// Round 4: critique of real Round 3 (run 49790752434, artifact 16998110822; all 45 panels).
// Budget PASS 0.68 entrance, 0.55 tea, 0.58 read; 193216 triangles, 45 calls, 5 lights; no browser errors.
// Entrance: improved layered plants, but rectangular staging and empty central floor lack botanical richness.
// Behind: garden windows and path work, hard pale horizontal gap persists under tree crowns at dusk/day.
// Down: medallion is too graphically simple for a luxury Victorian floor.
// Tea: closer table and cup work; ahead has flat lawn and huge untextured fruit; down has strong rug, bare tabletop.
// Roof: rain and chandelier are clear; night the central urn is a silhouette, more illuminated depth needed.
// Reading: cup/books/orchid visible, leaves angular; behind has dark urn, night windows are mostly black.
// Doors: window framing improved, down has blocky boots and repetitive mat; behind needs richer staging.
// QA run 49790777192: 15 preflight candidates (down from 37), 30/30 face views, 5/5 floors, no errors.
// Zfight top 80: only 2 COPLANAR boot groups; no fights@16bit in reported groups.
// Seatprobe first hit is cushion, actual table top .79m at .35m tea/.40m reading, eye above cushion .745m.
// QA checks: no floating/overlap/coplanar/blocked/routeClip/unreachable; 2 intentional seated tourClip.
// Round 4 changes below are unverified until new review and diagnostics. Reference-place review still pending.
// Round 3: geometry corrections and night/garden refinement after actual Round 2 review.
// Evidence: actions/runs/49786080513 (all 45 panels reviewed), budget 0.72/0.56/0.59,
// 190324 triangles max, 42 calls max, 3 lights, no browser errors.
// Diagnostics actions/runs/49786507469: 30/30 face views, 5/5 floor views; 37 candidates.
// Entrance: aisle improved but dark at night; behind has a hard garden horizon; floor repeat deliberate.
// Tea: lamp and tea visible, table too far, down shows cushion/rug; behind lacks night depth.
// Roof: rain and ironwork clear; lantern bodies visibly separated from bases; down repetitive.
// Reading: books/orchid visible, table too far, broad leaves still angular; behind dark central display.
// Doors: house/path recognizable, distant window and path z-fight candidates; down has blocky boots.
// Geometry: coplanar corner caps, window overlap and path-on-lawn; seat eye height .745m above cushion,
// actual table edges .65/.70m ahead at .69m; tourClip flags intentional seated poses inside seat colliders.
// Fix below is NOT validated yet; cutout fringes and remaining back-face candidates require recheck.
// Reference-place review and Quest device test not yet run.
const PCV={m:{},photo:{},cards:[], glass:null, flash:0, next:12, audio:null, thunder:-1, seed:1895};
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
// Encaustic geometric floor (Minton style): 0.6 m repeat of 15 cm tiles. Terracotta and buff squares on the diagonal,
// black diamonds at the joints, and every other buff tile printed with a quatrefoil in red and slate blue.
function pcvEncaustic(){
  const N=1024,C=N/4,[cv,g]=kitCv(N,N);let sd=7;const rn=()=>{sd=(Math.imul(1664525,sd)+1013904223)>>>0;return sd/4294967296;};
  g.fillStyle='#6f6152';g.fillRect(0,0,N,N);
  const RED=[138,84,62],BUFF=[204,186,152],BLK=[48,43,40],BLUE=[66,76,90];
  const rgb=(c,k)=>`rgb(${c.map(v=>Math.round(Math.min(255,v*k))).join(',')})`;
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*C+3,y=j*C+3,w=C-6,red=(i+j)%2===0,k=.92+.14*rn();
    g.fillStyle=rgb(red?RED:BUFF,k);g.fillRect(x,y,w,w);
    if(!red&&(i%2===0)){const cx=x+w/2,cy=y+w/2;g.fillStyle=rgb(RED,k*.95);
      for(let q=0;q<4;q++){const a=q*Math.PI/2;g.beginPath();g.arc(cx+Math.cos(a)*w*.17,cy+Math.sin(a)*w*.17,w*.16,0,TAU);g.fill();}
      g.fillStyle=rgb(BUFF,k);g.beginPath();g.arc(cx,cy,w*.13,0,TAU);g.fill();
      g.fillStyle=rgb(BLUE,k);g.beginPath();for(let q=0;q<8;q++){const a=q*Math.PI/4,r=q%2?w*.05:w*.11;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}g.closePath();g.fill();
      g.strokeStyle=rgb(BLUE,k);g.lineWidth=w*.025;g.strokeRect(x+w*.07,y+w*.07,w*.86,w*.86);}
    else if(!red){g.strokeStyle=rgb(RED,k*.9);g.lineWidth=w*.03;g.strokeRect(x+w*.1,y+w*.1,w*.8,w*.8);}
  }
  // black diamonds over every joint
  for(let j=0;j<=4;j++)for(let i=0;i<=4;i++){const cx=i*C,cy=j*C,r=C*.17;g.fillStyle='#6f6152';g.beginPath();g.moveTo(cx,cy-r-3);g.lineTo(cx+r+3,cy);g.lineTo(cx,cy+r+3);g.lineTo(cx-r-3,cy);g.closePath();g.fill();
    g.fillStyle=rgb(BLK,.9+.2*rn());g.beginPath();g.moveTo(cx,cy-r);g.lineTo(cx+r,cy);g.lineTo(cx,cy+r);g.lineTo(cx-r,cy);g.closePath();g.fill();}
  // fired-clay speckle and gentle wear
  const d=g.getImageData(0,0,N,N),px=d.data;for(let i=0;i<px.length;i+=4){const n=(rn()-.5)*16;px[i]+=n;px[i+1]+=n;px[i+2]+=n;}g.putImageData(d,0,0);
  g.globalAlpha=.05;for(let i=0;i<60;i++){g.fillStyle=rn()<.5?'#fff':'#000';g.beginPath();g.ellipse(rn()*N,rn()*N,20+rn()*90,10+rn()*40,rn()*3,0,TAU);g.fill();}g.globalAlpha=1;
  const t=canvasTex(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
// A round encaustic panel on the axis: borders, a running key and an eight-point star.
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
function pcvMat(){
  const M=PCV.m;
  const plain=(n,c,r=.7,extra={})=>M[n]=stdMat('pcv'+n,{color:c,roughness:r,envMapIntensity:0,...extra},{noWet:true,key:'pcvPlain'});
  plain('leafDeep',0x244b32,.75);plain('leafMid',0x426a3c,.68);plain('leafLight',0x63864b,.62);
  plain('iron',0xc4c9b6,.49);plain('bronze',0x59422a,.42,{metalness:.25});
  plain('base',0x9b8b72,.88);plain('stone',0xc5b29a,.85);plain('soil',0x29251b,.98);
  plain('pot',0x92704e,.85);plain('china',0xcdd6cb,.41);plain('blue',0x304968,.55);
  // Dark satin walnut grain: longitudinal grain instead of enlarged wicker.
  const [wc,wg]=kitCv(128,256);wg.fillStyle='#a58b70';wg.fillRect(0,0,128,256);
  for(let i=0;i<110;i++){const x=(i*47.13)%128,amp=1.5+2.5*Math.sin(i*2.13)**2;
    wg.strokeStyle=i%4===0?'rgba(70,37,18,.18)':'rgba(230,204,167,.10)';wg.lineWidth=.5+(i%3)*.35;
    wg.beginPath();for(let y=0;y<=256;y+=8){const q=x+amp*Math.sin(y*TAU/256+i*.19)+.6*Math.sin(y*TAU/64+i);if(y===0)wg.moveTo(q,y);else wg.lineTo(q,y);}wg.stroke();}
  const walnut=canvasTex(wc);walnut.wrapS=walnut.wrapT=THREE.RepeatWrapping;
  plain('wood',0x95704c,.52,{map:walnut,tile:.60});
  plain('cane',0x9b7448,.56);plain('caneDark',0x69482d,.66);plain('piping',0xb9a174,.76);
  plain('velvet',0x405b48,.95);plain('velvetRose',0x874e4a,.92);plain('linen',0xdcd0ae,.90);
  plain('glaze',0x657a62,.32);plain('ivory',0xe1d7bc,.34);plain('porcelainBlue',0x2c4b71,.4);plain('marble',0xd4c5ad,.42,{map:PCV.photo.lime.tex,tile:.55});
  plain('weave',0xc6a477,.77,{map:PCV.photo.rattan.tex,tile:.16});
  plain('cush',0xb2aa8a,.88);plain('burgundy',0x723b38,.85);plain('paper',0xe4d2a6,.94);
  plain('book',0x465f4c,.78);plain('lamp',0xffc076,.55,{emissive:col(0xffb04d),emissiveIntensity:1.5});
  plain('floral',0xe8d5bf,.91,{map:PCV.photo.damaskC.tex,tile:.26});
  plain('rug',0xffffff,.96,{map:PCV.photo.aubusson.tex,cast:false});
  plain('floor',0xd2c8b8,.5,{map:pcvEncaustic(),tile:.6,cast:false});
  plain('rosette',0xd2c8b8,.46,{map:pcvRosette(),cast:false});
  plain('flags',0xb5a38b,.38,{map:PCV.photo.flags.tex,tile:1.5,cast:false});
  plain('lawn',0x68794f,.88,{map:PCV.photo.lawn.tex,tile:5,cast:false});
  plain('house',0xc6b9a4,.87,{map:PCV.photo.lime.tex,tile:1.4});
  plain('roof',0x4c5052,.85);plain('window',0xa27d46,.65,{emissive:col(0xffb35e),emissiveIntensity:.45});
  plain('mat',0xb89a68,.98,{map:PCV.photo.rattan.tex,tile:.09});
  plain('inlay',0x65594c,.61);plain('inlayLight',0xbba17a,.56);plain('terracotta',0xb07a55,.84,{map:PCV.photo.lime.tex,tile:.45});plain('shade',0xe8cda0,.78,{emissive:col(0xffb86c),emissiveIntensity:.65});
  plain('tea',0x603621,.58);plain('boot',0x332e26,.57);plain('sole',0x1d1a16,.85);plain('leather',0x483a2f,.62);plain('gilt',0x9c7844,.45,{metalness:.28});plain('umbrella',0x2b473e,.88);
}
function pcvRoof(x){return 4.35+3.05*Math.sqrt(Math.max(0,1-(x/6)**2));}
function pcvShell(){
  PCV.doorGlass=[];
  // 12 x 19.2 m, six 3.2 m bays, a continuous central promenade.
  cover(-6,-9.6,6,9.6,(x)=>pcvRoof(x),.95);
  pcvBox('base',0,-.15,0,12.1,.28,19.3);
  const fg=new THREE.PlaneGeometry(11.94,19.12),fu=fg.attributes.uv;
  for(let i=0;i<fu.count;i++)fu.setXY(i,fu.getX(i)*11.94/.6,fu.getY(i)*19.12/.6);
  SB.add(fg,PCV.m.floor,mtx(0,.001,0,-PI/2));
  // Removed thin perimeter overlay: reported depth conflict at headset distances.
  // Inlaid promenade borders and two medallions reward the downward viewpoints.
  for(const side of [-1,1])for(const [x,w,m] of [[1.63,.060,'inlay'],[1.74,.028,'inlayLight']])pcvBox(m,side*x,.004,0,w,.004,15.9);
  for(const z of [-7.3,0])SB.add(new THREE.CircleGeometry(.92,48),PCV.m.rosette,mtx(0,.004,z,-PI/2));
  for(const s of [-1,1]){
    pcvBox('base',s*6,.30,0,.30,.60,18.90);
    pcvBox('stone',s*5.84,.52,0,.075,.07,18.75);pcvBox('stone',s*5.84,.12,0,.075,.085,18.75);
    pcvBox('stone',s*6,.61,0,.40,.10,18.80);
    for(let j=0;j<=12;j++){
      const z=-9.6+j*1.6;
      pcvBox('iron',s*6,2.43,z,.07,3.65,.07);
      if(j%2===0){
        pcvTurn('iron',s*5.97,.65,z,[[.17,0],[.19,.09],[.12,.20],[.085,.31],[.085,3.42],[.14,3.54],[.18,3.62]],12);
        pcvBox('iron',s*5.97,4.31,z,.33,.13,.33);
      }
    }
    for(const y of [1.03,2.75,4.31])pcvBox('iron',s*6,y,0,.10,.07,19.2);
    // v89: a pierced cast-iron valance under the eaves, one plate per bay between the posts (the rings used to float
    // free of everything in the wall plane)
    for(let j=0;j<12;j++){const zc=-8.8+j*1.6;SB.add(pcvPierced(1.52,.27,[[-.56,.09],[-.28,.045],[0,.09],[.28,.045],[.56,.09]]),PCV.m.iron,mtx(s*5.925,4.125,zc,0,PI/2,0));
      pcvBox('iron',s*5.935,3.965,zc,.035,.03,1.52);}
  }
  const roofPts=[];for(let i=0;i<=16;i++){let a=PI-i*PI/16;roofPts.push([6*Math.cos(a),4.35+3.05*Math.sin(a)]);}
  for(let j=0;j<=12;j++){
    const z=-9.6+j*1.6;
    for(let i=0;i<16;i++){const a=roofPts[i],b=roofPts[i+1];pcvRod('iron',[a[0],a[1],z],[b[0],b[1],z],j%2===0?.082:.027,6);}
  }
  for(const [x,y] of roofPts)pcvRod('iron',[x,y,-9.6],[x,y,9.6],.025,6);
  for(const z of [-6.4,-3.2,0,3.2,6.4])for(const side of [-1,1]){
    pcvRod('iron',[side*5.95,4.25,z],[side*3.7,pcvRoof(3.7)-.14,z],.046,8);
    // v89: the strut and the rib are joined by a pierced spandrel plate (three rings used to hang in the air between them)
    SB.add(pcvSpandrel(side),PCV.m.iron,mtx(0,0,z));
  }
  for(const z of [-9.6,9.6]){
    // v89: the garden doors are a real way out. The plinth, sill and low rails stop at the doorway (they used to run
    // straight across it, behind a centre post and a kick panel), the two leaves stand open to the garden and a stone
    // threshold and step lead down to the path.
    const sz=Math.sign(z),DW=1.19;
    for(const s of [-1,1]){
      pcvBox('base',s*3.72,.30,z,4.86,.60,.30);
      pcvBox('stone',s*3.73,.61,z,4.94,.10,.40);
      for(const y of [1.03,2.75])pcvBox('iron',s*3.595,y,z,4.81,.075,.10);
    }
    pcvBox('iron',0,4.31,z,12,.075,.10);
    // the mullions over the doorway start at the fanlight's arc
    for(let x=-5.25;x<=5.25;x+=1.5){const y0=Math.abs(x)<DW?2.90+Math.sqrt(DW*DW-x*x):.65;pcvBox('iron',x,(pcvRoof(x)+y0)/2,z,.075,pcvRoof(x)-y0,.10);}
    for(const x of [-DW,DW])pcvBox('iron',x,1.97,z,.12,3.94,.15);
    pcvBox('iron',0,2.89,z,2.45,.12,.15);
    pcvBox('stone',0,-.144,z+sz*.10,2.50,.312,.40);   // threshold, z 9.50-9.90, top 1 cm above the tiles
    pcvBox('stone',0,-.225,z+sz*.475,2.62,.15,.35);   // the step down, top -0.15, onto the path at -0.30
    // the leaves: hinged on the posts' inner faces, swung out 100 degrees, so they rest beside the path
    for(const s of [-1,1]){
      const hx=s*1.13,hz=z+sz*.085,a=100*PI/180,dx=-s*Math.cos(a),dz=sz*Math.sin(a),ry=Math.atan2(-dz,dx),L=1.12;
      const P=(u,y)=>[hx+dx*u,y,hz+dz*u];
      const B=(u,y,w,h,d,m='iron')=>SB.add(boxG(w,h,d),PCV.m[m],mtx(hx+dx*u,y,hz+dz*u,0,ry,0));
      B(.0325,1.415,.065,2.82,.05);B(L-.0325,1.415,.065,2.82,.05);          // stiles
      B(L/2,.07,L,.14,.05);B(L/2,.60,L,.06,.05);B(L/2,2.79,L,.07,.05);      // bottom, lock and top rails
      B(L/2,.35,L-.11,.42,.03);                                             // kick panel
      B(L/2,1.69,.028,2.13,.035);for(const y of [1.33,2.05])B(L/2,y,L-.12,.028,.035);   // glazing bars
      for(const w of [-1,1]){const u=L-.075,ox=dz*w*.045*-1,oz=-dx*w*.045*-1;   // lever handles on both faces
        SB.add(cylG(.011,.011,.12,8).rotateZ(PI/2),PCV.m.bronze,mtx(hx+dx*u+ox,1.04,hz+dz*u+oz,0,ry,0));
        SB.add(boxG(.035,.11,.012),PCV.m.bronze,mtx(hx+dx*(u+.03)+ox*.75,1.04,hz+dz*(u+.03)+oz*.75,0,ry,0));}
      PCV.doorGlass=PCV.doorGlass||[];PCV.doorGlass.push([P(.065,.63),P(L-.065,.63),P(L-.065,2.755),P(.065,2.755)]);
    }
    for(let i=0;i<12;i++){
      const a=i*PI/12,b=(i+1)*PI/12;
      pcvRod('iron',[1.19*Math.cos(a),2.90+1.19*Math.sin(a),z],[1.19*Math.cos(b),2.90+1.19*Math.sin(b),z],.048);
      if(i%2===0)pcvRod('iron',[0,2.90,z],[1.19*Math.cos(a),2.90+1.19*Math.sin(a),z],.022);
    }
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
    const a=roofPts[i],b=roofPts[i+1],y0=i===7||i===8?2.83:.65;quad([a[0],y0,z],[b[0],y0,z],[b[0],b[1],z],[a[0],a[1],z],i);   // open doorway below the transom
  }
  for(const [k,q] of (PCV.doorGlass||[]).entries())quad(...q,k*3+1);
  const [cv,g]=kitCv(256,512);g.clearRect(0,0,256,512);
  for(let i=0;i<100;i++){
    const x=pcvRange(0,256),y=pcvRange(0,512),h=pcvRange(8,100),w=pcvRange(.4,1.6);
    const grad=g.createLinearGradient(x,y,x,y+h);grad.addColorStop(0,'rgba(255,255,255,0)');grad.addColorStop(.85,'rgba(255,255,255,.65)');grad.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=grad;g.fillRect(x,y,w,h);
  }
  const rt=canvasTex(cv);rt.wrapS=rt.wrapT=THREE.RepeatWrapping;
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
    uniforms:{uTime:SHU.uTime,uRain:{value:rt},uFlash:{value:0},uWet:{value:1},uDay:{value:1},uLamp:{value:0}},
    vertexShader:'varying vec2 vUv; varying float vY; void main(){vUv=uv;vY=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    // Night: streaks only catch the lamps (dim, warm), the roof's run softer than the walls'; the glass keeps a faint warm sheen.
    fragmentShader:'varying vec2 vUv; varying float vY; uniform sampler2D uRain; uniform float uTime,uFlash,uWet,uDay,uLamp; void main(){float roof=smoothstep(4.3,4.6,vY);float r=texture2D(uRain,vec2(vUv.x,vUv.y-uTime*.34)).a*uWet*mix(1.,.55,roof);'
     +'vec3 day=mix(vec3(.24,.36,.48),vec3(.75,.84,1.),clamp(r*1.2,0.,1.)),nite=mix(vec3(.05,.06,.08),vec3(.55,.42,.28),clamp(r*1.1,0.,1.));vec3 c=mix(nite,day,uDay)+vec3(.6,.7,.9)*uFlash*.6;'
     +'float a=.045+r*mix(.10,.29,uDay)+uFlash*.07+uLamp*.05*(1.-roof*.6);gl_FragColor=vec4(c,a);}'});
  PCV.glass=new THREE.Mesh(geo,mat);PCV.glass.renderOrder=4;scene.add(PCV.glass);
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
function pcvLamp(x,y,z,key){
  pcvBox('bronze',x,y-.26,z,.24,.06,.24);
  pcvTurn('lamp',x,y-.175,z,[[0,0],[.07,0],[.095,.05],[.095,.30],[.07,.35],[0,.35]],6);
  for(let i=0;i<6;i++){const a=i*TAU/6;pcvRod('bronze',[x+Math.cos(a)*.098,y-.125,z+Math.sin(a)*.098],[x+Math.cos(a)*.098,y+.125,z+Math.sin(a)*.098],.007,4);}
  pcvBox('bronze',x,y-.2025,z,.105,.055,.105);
  for(const a of [-1,1])for(const b of [-1,1])pcvRod('bronze',[x+a*.115,y-.24,z+b*.115],[x+a*.085,y+.24,z+b*.085],.018);
  pcvTurn('bronze',x,y+.22,z,[[.17,0],[.13,.08],[.035,.16],[0,.19]],8);
  if(y<4)pool(x,z,key?2.25:2.7,key?.95:.58,1);halo(x,y,z,key?.34:.42,[1,.64,.32],1);
  if(key){PL[key]=[x,y,z];hitBox('Lantern',x,y,z,.38,.65,.38,'lanterns');}
}
// Small silk-shaded reading lamps: leave the view of the storm unobstructed.
function pcvTableLamp(x,z,key){
  // a Victorian painted-glass oil lamp (Poly Haven) in the tea nook, a stained-glass one (Wayfair) by the books
  if(key==='pcvTea'?photoPut('oillamp',x,.79,z,.4,.74):photoPut('tiffany',x,.79,z,.3,.76,{grp:1})){const y=key==='pcvTea'?1.17:1.13;
    if(key==='pcvTea'){const g=new THREE.SphereGeometry(.0075,10,8);g.scale(1,2.6,1);SB.add(g,PCV.m.shade,mtx(x,1.155,z));}
    halo(x,y,z,key==='pcvTea'?.24:.3,[1,.64,.32],1);PL[key]=[x,y+(key==='pcvTea'?.02:-.02),z];hitBox('Table lamp',x,1.06,z,.34,.55,.34,'lanterns');return;}
  pcvTurn('bronze',x,.792,z,[[0,0],[.105,0],[.106,.018],[.07,.036],[.024,.05],[.021,.23],[.065,.24]],20);
  pcvTurn('shade',x,1.00,z,[[.143,0],[.136,.012],[.075,.205],[.064,.205],[.069,.19],[.128,.01]],24);
  pcvRing('bronze',x,1.004,z,.143,.006,PI/2);pcvRing('bronze',x,1.204,z,.075,.006,PI/2);
  pcvTurn('bronze',x,1.205,z,[[.025,0],[.018,.027],[0,.04]],12);
  halo(x,1.1,z,.17,[1,.64,.32],1);PL[key]=[x,1.12,z];hitBox('Table lamp',x,1.01,z,.31,.45,.31,'lanterns');
}
function pcvRug(x,z,w,d){SB.add(new THREE.PlaneGeometry(w,d),PCV.m.rug,mtx(x,.009,z,-PI/2));}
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
// Round 8: reviewed all 45 Round 7 panels (run 49894457217); budget 0.72, 233340 tris, 61 draws, 6 lights, no errors.
// Entrance: architecture and central urn legible, but foliage reads as stacked discs and aisle is repetitive.
// Tea: close porcelain and lamp work; upholstery pattern oversized, garden becomes black at night.
// Roof: rain clear, chandelier boxy; down view repeats tiles. Reading: orchid and books close, central foliage artificial.
// Doors: lit house and path clear, mat dark and coarse. QA 49894478366: 7 back-face candidates, 1 tiling candidate,
// 2 seated tour collision reports; no blocked routes, floating, overlap or coplanar reports. Do not hide seat collisions.
// Round 8 focuses on organic leaf silhouettes, textile scale, and night garden legibility; re-review required.
function pcvFurniture(){
 // Dense evergreen specimens without the kit citrus fruit default. Opaque, merged leaf geometry.
 // Bay-like standards and staging plants: the kit's 3-D shrub (real leaves, lit and glossy), fruit only on the orange.
 // Headset budget: overlapping crowns are overdraw, so their leaves use a cheap per-vertex-lit material (swapped in for kitShrub).
 PCV.m.shrub=PCV.m.shrub||new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,name:'pcvShrub'});
 function evergreen(x,y,z,h,r,n,seed,fruit){kitFlMats();const keep=MATS.kitLeafV;MATS.kitLeafV=PCV.m.shrub;try{kitShrub(SB,x,y,z,{kind:'citrus',h,r,n:Math.round(n*4.2),fruit:fruit||0,seed});}finally{MATS.kitLeafV=keep;}}

 // Hero objects: small-scale turned legs, gilt edge and floral table linen.
 function table(x,z,r){pcvTurn('caneDark',x,0,z,[[.19,0],[.20,.035],[.12,.07],[.065,.12],[.045,.31],[.075,.45],[.047,.60],[.10,.70],[.13,.73]],24);
  for(let i=0;i<4;i++){const a=i*TAU/4;const pts=[[x,.30,z],[x+Math.cos(a)*.12,.19,z+Math.sin(a)*.12],[x+Math.cos(a)*.24,.07,z+Math.sin(a)*.24],[x+Math.cos(a)*.30,.045,z+Math.sin(a)*.30]];
   SB.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),12,.028,8,false),PCV.m.cane,mtx(0,0,0));}
  pcvTurn('wood',x,.73,z,[[0,0],[r-.015,0],[r,.015],[r,.047],[r-.012,.06],[0,.06]],40);pcvRing('gilt',x,.766,z,r+.002,.004,PI/2);}

 pcvRug(-3.82,-4.2,3.35,3.7);pcvRug(3.85,4.35,3.35,3.7);
 pcvSeat(-3.25,-4.15,-PI/2,1.83);pcvSeat(-4.65,-5.65,0,.84);pcvSeat(3.25,4.35,PI/2,1.46);
 // Table edges 0.35m and 0.37m ahead; tops 0.53m below eye.
 table(-4.08,-4.15,.48);table(4.04,4.35,.42);
 if(!photoCup(SB,-3.80,.79,-4.02,2.2,PCV.m.tea))pcvCup(-3.80,.793,-4.02);if(!photoCup(SB,-4.33,.79,-4.40,.6,PCV.m.tea))pcvCup(-4.18,.793,-4.37);
 if(!photoPut('teapot',-4.17,.79,-4.02,2.5)){
 pcvTurn('china',-4.22,.79,-4.04,[[.045,0],[.082,.03],[.11,.09],[.095,.15],[.062,.18],[.07,.19],[0,.205]],24);
 pcvRing('china',-4.22,.89,-4.16,.068,.012,0,PI/2);
 pcvRod('china',[-4.22,.86,-3.95],[-4.22,.91,-3.88],.025,10);pcvRod('china',[-4.22,.91,-3.88],[-4.22,.96,-3.84],.017,10);
 pcvTurn('blue',-4.22,.995,-4.04,[[.021,0],[.025,.014],[0,.035]],12);
 pcvRing('gilt',-4.22,.979,-4.04,.065,.004,PI/2);pcvRing('porcelainBlue',-4.22,.844,-4.04,.102,.005,PI/2);
 }else{photoPut('sugar',-3.98,.79,-3.86,1.1);photoPut('teaplate',-3.72,.79,-4.33,0);photoPut('teaplate',-3.72,.796,-4.33,.7,.8);}
 pcvTurn('china',-4.23,.79,-4.35,[[.07,0],[.033,.025],[.025,.065],[.115,.078],[.117,.087],[0,.087]],20);
 pcvTurn('burgundy',-4.23,.877,-4.35,[[.075,0],[.075,.035],[.07,.042],[0,.045]],20);
 pcvBook(-4.06,.79,-4.39,.18,'burgundy');
 // A small folded linen napkin and teaspoon on the near edge, not under the cup.
 SB.add(roundBoxG(.13,.012,.095,.004,2),PCV.m.linen,mtx(-3.83,.798,-4.28,0,.18));
 pcvRod('gilt',[-3.87,.809,-4.27],[-3.79,.809,-4.25],.004,6);
 SB.add(new THREE.SphereGeometry(1,10,6),PCV.m.gilt,mtx(-3.78,.81,-4.247,0,0,0,.021,.005,.012));
 pcvBook(3.90,.79,4.43,.1);pcvBook(3.90,.844,4.43,-.12,'burgundy');
 for(const z of [4.36,4.39,4.46,4.49])pcvBox('gilt',3.788,.872,z,.005,.018,.009,0,-.12);if(!photoCup(SB,3.80,.79,4.17,-.9,PCV.m.tea))pcvCup(3.80,.79,4.21);if(!photoPut('vaseflowers',4.2,.79,4.5,.6,1.55))kitOrchid(SB,4.23,.79,4.49,1.1,.7);
 pcvTableLamp(-4.29,-3.88,'pcvTea');pcvTableLamp(4.27,4.10,'pcvRead');
 colCirc(-4.08,-4.15,.48,'tea table');colCirc(4.04,4.35,.42,'reading table');
 for(const side of [-1,1])for(const z of [-8,-1.6,1.6,8]){pcvRod('bronze',[side*5.98,2.84,z],[side*5.72,2.84,z],.025);pcvRod('bronze',[side*5.72,2.84,z],[side*5.72,2.94,z],.017);pcvLamp(side*5.72,2.55,z,null);}
 PL.pcvWest=[-4.9,2.15,-1.6];PL.pcvEast=[4.9,2.15,1.6];
 pcvTurn('stone',0,0,3.0,[[.48,0],[.52,.10],[.43,.18],[.38,.38],[.52,.52],[.75,.67],[.76,.75],[.68,.80],[.59,.70],[.59,.64]],28);
 SB.add(new THREE.CircleGeometry(.59,24),PCV.m.soil,mtx(0,.66,3,-PI/2));evergreen(0,.68,3.0,1.76,.87,240,5,9);colCirc(0,3.0,.78,'central jardiniere');
 pcvRing('gilt',0,.745,3,.758,.012,PI/2);
 for(const yy of [.12,.40])pcvRing('gilt',0,yy,3,yy<.2?.49:.41,.009,PI/2);
 for(let i=0;i<12;i++){const a=i*TAU/12;pcvRod('gilt',[.54*Math.cos(a),.52,3+.54*Math.sin(a)],[.72*Math.cos(a),.68,3+.72*Math.sin(a)],.012,5);}
 // Underplant the central citrus specimen and frame the promenade with planted staging.
 for(let i=0;i<5;i++){const a=i*TAU/5;evergreen(.40*Math.cos(a),.72,3+.40*Math.sin(a),.32+i*.035,.26,35,31+i);}
 for(const side of [-1,1])for(const z of [-5.05,1.25]){
   const x=side*2.39;pcvBox('terracotta',x,.30,z,.66,.60,1.22);pcvBox('glaze',x,.59,z,.74,.12,1.30);
   for(const face of [-1,1]){for(const q of [-.36,0,.36])pcvBox('gilt',x+face*.337,.30,z+q,.012,.34,.025);pcvBox('gilt',x+face*.342,.49,z,.012,.024,1.16);}pcvBox('soil',x,.655,z,.61,.014,1.17);
   for(const dz of [-.37,0,.37])evergreen(x,.66,z+dz,.38+.28*(dz===0)+.09*(side*dz>0),.31,55,Math.round(50+side*9+z*3+dz*11));
   colRect(x,z,.37,.65,0,'planted staging');
 }
 for(const side of [-1,1])for(const z of [-.9,5.8]){const x=side*2.52;pcvTurn('stone',x,0,z,[[.37,0],[.41,.10],[.33,.20],[.45,.43],[.48,.52],[.42,.56],[.39,.48]],18);SB.add(new THREE.CircleGeometry(.39,20),PCV.m.soil,mtx(x,.47,z,-PI/2));evergreen(x,.48,z,1.02+(side>0?.25:0),.54,100,Math.round(z*3+7));colCirc(x,z,.48,'planted urn');}
 pcvRod('bronze',[0,7.39,1.6],[0,5.72,1.6],.018,8);
 for(let i=0;i<8;i++){let a=i*TAU/8,x=.43*Math.cos(a),z=1.6+.43*Math.sin(a);pcvRod('bronze',[0,5.77,1.6],[x,5.57,z],.023);pcvLamp(x,5.18,z,null);}
 pcvRing('bronze',0,5.34,1.6,.48,.035,PI/2);
 pcvTurn('bronze',0,5.03,1.6,[[0,0],[.045,.045],[.075,.09],[.035,.17],[.035,.48]],16);
 for(let i=0;i<8;i++){const a=i*TAU/8;pcvRod('bronze',[0,5.12,1.6],[.43*Math.cos(a),5.34,1.6+.43*Math.sin(a)],.014,6);}PL.pcvRidge=[0,4.40,1.6];
 // A smaller suspended lantern over the entrance, with its own warm pool.
 pcvRod('bronze',[0,7.39,-4.8],[0,4.60,-4.8],.022,8);pcvLamp(0,4.16,-4.8,null);PL.pcvEntry=[0,3.95,-4.8];
 pool(0,-4.8,3.2,.42,1);pool(0,3,2.7,.40,1);
 for(const side of [-1,1]){const z=side*8.35;pcvBox('caneDark',0,.006,z,1.9,.012,1.05);pcvBox('mat',0,.008,z,1.76,.012,.91);const ux=side*1.23;pcvTurn('bronze',ux,0,z,[[0,0],[.16,0],[.22,.04],[.22,.60],[.24,.64],[.23,.68],[.18,.66],[.18,.08],[0,.08]],20);
  for(let i=0;i<2;i++){const x=ux+i*.08-.04;pcvRod('bronze',[x,.09,z],[x+.04,.89,z],.012);pcvTurn('umbrella',x,.13,z,[[.015,0],[.06,.16],[.065,.50],[.019,.62]],9);}colCirc(ux,z,.25,'umbrella stand');
  for(let i=0;i<2;i++){const x=-side*.81+i*.17-.085;const zz=z+(i?.045:-.025);
    // Separate sole, rounded vamp and tapered shaft; no coincident side faces.
    SB.add(roundBoxG(.14,.035,.31,.014,2),PCV.m.sole,mtx(x,.022,zz));
    SB.add(roundBoxG(.126,.10,.285,.045,3),PCV.m.leather,mtx(x,.085,zz));
    pcvTurn('boot',x,.136,zz+side*.070,[[.056,0],[.057,.04],[.049,.13],[.059,.22],[.064,.27],[.055,.28],[.047,.25]],16);
    pcvRing('leather',x,.415,zz+side*.070,.059,.006,PI/2);
  }
 }
}
function pcvPlants(){
  // Opaque curved leaves, individual leaflets, stems and petals, no sprites.
  const P=[],C=[],UV=[],IX=[];const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  function leaf(a,b,w,c,curve=.20){
    const delta=b.clone().sub(a),side=new THREE.Vector3(-delta.z,0,delta.x);
    if(side.lengthSq()<.00001)side.set(1,0,0);side.normalize();
    const wide=w>.07,J=wide?2:1,cols=2*J+1,jit=.86+.28*Math.random(),start=P.length/3,steps=wide&&delta.length()>.25?8:(w>.10?6:3);
    for(let i=0;i<=steps;i++){
      const t=i/steps,p=a.clone().lerp(b,t);p.y+=Math.sin(t*PI)*delta.length()*curve;
      const width=Math.max(.00001,Math.sin(PI*Math.min(.98,t*.94+.03))**.7*w);
      for(let j=-J;j<=J;j++){const f=j/J;
        const q=p.clone().addScaledVector(side,f*width);q.y-=f*f*width*.32;
        P.push(q.x,q.y,q.z);const k=(1.08-.14*Math.abs(f))*(.62+.5*t)*jit;
        C.push(c.r*k,c.g*k,c.b*k);UV.push((f+1)/2,t);
      }
    }
    for(let i=0;i<steps;i++)for(let j=0;j<cols-1;j++){const k=start+i*cols+j;IX.push(k,k+1,k+cols+1,k,k+cols+1,k+cols);}
  }
  const greens=[0x244832,0x3b603d,0x56713e,0x305943,0x718c52].map(x=>new THREE.Color(x));
  function pot(x,z,r,h,china=false){
    pcvTurn(china?'glaze':'pot',x,0,z,[[0,-.013],[r*.65,-.013],[r*.76,.045],[r*.93,h*.72],[r,h*.90],[r*1.035,h*.96],[r*1.035,h],[r*.88,h],[r*.87,h*.89]],16);
    SB.add(new THREE.CircleGeometry(r*.868,20),PCV.m.soil,mtx(x,h*.90,z,-PI/2));
    if(china){pcvRing('gilt',x,h*.974,z,r*1.035,.009,PI/2);pcvRing('porcelainBlue',x,h*.25,z,r*.81,.012,PI/2);}
    else pcvRing('terracotta',x,h*.965,z,r*1.035,.009,PI/2);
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
    const y=.42;pot(x,z,r,y,true);const c=new THREE.Color(shade),hsl={};c.getHSL(hsl);
    const col=hsl.s<.2?'white':hsl.h>.6&&hsl.h<.8?'lav':hsl.h>.85||hsl.h<.03?(hsl.l>.7?'blush':'pink'):hsl.h<.15?'cream':'blush';
    kitBouquet(SB,x,y*.9,z,{R:r*.85,h:.16,n:Math.round(9+r*14),s:.05*r/.34,th:1.35,lv:16,mix:[['hyd',col,3],['rose',col==='lav'?'white':col,1]]});
  }
  // the plants you sit or walk beside: scanned ones (Poly Haven) in terracotta
  const real=(id,x,z,s,old)=>{if(photoPut(id,x,0,z,x*3+z,s)){colCirc(x,z,.31*s,'planter');return;}old();};
  for(const [x,z,h,r] of [[-5.1,-7.5,2.3,.51],[5.05,-6.9,2.8,.58],[-5.04,-.7,2.6,.55],[5.03,.1,2.25,.53],[-5.1,6.5,2.75,.57],[5.04,7.1,2.50,.54]])palm(x,z,h,r);
  for(const [x,z,r,s] of [[-4.9,-2.1,.38,1],[4.9,-4.6,.46,1.16],[-4.8,2.9,.5,1.2],[4.85,2.6,.39,1.1],[-4.8,8.25,.44,1.05],[4.8,-8.4,.39,1.05]])fern(x,z,r,s);
  for(const [x,z,r,c] of [[-4.0,-7.35,.36,0x9b8cbe],[4.25,-3.3,.34,0xca879b],[-4.5,1.3,.38,0xead8c5],[4.55,-1.6,.36,0xc68da6],[-4.25,5.1,.34,0xa89cc9],[4.3,8.4,.39,0xe6d9b5]])bloom(x,z,r,c);
  // Deepen the botanical border with broad-leaved aspidistras and low flowering pots.
  for(const [x,z,r,s] of [[-5.18,-8.95,.36,.93],[5.16,-5.62,.35,1],[5.15,-2.25,.36,1.10],[-5.19,4.25,.38,1.12],[5.18,5.85,.36,1],[-5.18,-6.50,.31,.85],[5.18,8.65,.33,.90]])x===5.18&&z===5.85?real('fern',5.1,5.75,1.15,()=>broad(x,z,r,s)):broad(x,z,r,s);
  photoPut('camera',-1.45,0,5.55,PI+.25,1)&&colCirc(-1.45,5.55,.3,'plate camera');
  for(const [x,z,r,c] of [[-4.65,-1.35,.28,0xc7a8ba],[4.67,1.37,.28,0xe5c8a1],[-4.63,8.85,.28,0xbf9ac0],[4.17,-8.85,.27,0xe0d3b9]])bloom(x,z,r,c);
  // Trailing vines remain above head height along the eaves.
  for(const s of [-1,1])for(let k=0;k<4;k++){
    const z=-7.8+k*5.2;
    for(let i=0;i<12;i++){const y=4.35-i*.11,zz=z+.13*Math.sin(i*.62);const x=s*(5.72-.13*Math.sin(i*.45));
      leaf(v(x,y,zz),v(x-s*.19,y-.13,zz+(i%2?.18:-.18)),.075,greens[(i+k)%5]);}
  }
  kitKentia(SB,-4.2,-2.75,1.55);kitKentia(SB,4.3,2.85,1.55);
  kitKentia(SB,-2.35,-6.65,1.75);kitKentia(SB,2.35,-6.65,1.75);
  kitKentia(SB,-2.05,6.95,1.60);kitKentia(SB,2.05,6.95,1.60);
  // New palm/fern groups screen the two nooks but leave all five walk anchors intact.
  for(const [x,z,r,sc] of [[-5.25,-3.15,.25,.84],[5.22,3.45,.26,.90],[-2.75,-1.95,.30,.94],[2.80,-2.75,.32,1.0],[-2.90,4.95,.29,.92],[2.95,7.85,.28,.90]])real(z>4?'geranium':'fern',x,z,z>4?.95:1.02+sc*.1,()=>fern(x,z,r,sc));
 broad(-4.10,2.0,.28,1.25);broad(4.12,-1.05,.29,1.32);
  for(const [x,z,r,c] of [[-4.85,-3.02,.24,0xe5b0a0],[4.92,3.22,.23,0xe7c7b9],[-3.60,6.55,.28,0xcfa4bf],[3.72,-6.85,.26,0xe5ccaa]])bloom(x,z,r,c);
  // Hanging baskets soften the eaves, no collision at human height.
  for(const side of [-1,1])for(const z of [-4.8,4.8]){
    const x=side*4.45,y=3.65;pcvTurn('weave',x,y,z,[[0,0],[.09,0],[.24,.08],[.34,.22],[.34,.25],[.315,.25],[.315,.22],[.22,.10],[.08,.025],[0,.025]],20);
    SB.add(new THREE.CircleGeometry(.31,20),PCV.m.soil,mtx(x,y+.215,z,-PI/2));
    pcvRing('cane',x,y+.25,z,.34,.019,PI/2);pcvRod('bronze',[x,pcvRoof(x)-.12,z],[x,y+.73,z],.012);
    for(let j=0;j<3;j++){const a=j*TAU/3;pcvRod('bronze',[x,y+.73,z],[x+.32*Math.cos(a),y+.25,z+.32*Math.sin(a)],.009);}
    for(let j=0;j<16;j++){const a=j*TAU/16,ca=Math.cos(a),sa=Math.sin(a);leaf(v(x,y+.28,z),v(x+ca*.62,y+.30-pcvRange(.15,.65),z+sa*.62),.09,greens[j%5],.32);}
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));geo.setIndex(IX);geo.computeVertexNormals();
  // Headset budget: these broad fronds cover much of the hall, so they keep a cheap Lambert material (colour graded per leaf).
  const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));mesh.name='pcvLeaves';scene.add(mesh);
}
function pcvOutside(){
  // v89: clipped box hedges line the paths, so the walk out past the lamps has an edge at knee height (no bare lawn
  // up close); broken for the lamp plinths at z 12
  { const [hc,hg]=kitCv(128,128);hg.fillStyle='#41622f';hg.fillRect(0,0,128,128);
    for(let i=0;i<900;i++){const x=pcvRange(0,128),y=pcvRange(0,128),r=pcvRange(1,3.2),k=pcvRand();hg.fillStyle=k<.35?'rgba(22,40,18,.6)':k<.75?'rgba(104,140,66,.55)':'rgba(170,190,110,.45)';hg.beginPath();hg.ellipse(x,y,r,r*.7,pcvRange(0,3),0,TAU);hg.fill();}
    const ht=canvasTex(hc);ht.wrapS=ht.wrapT=THREE.RepeatWrapping;
    PCV.m.hedge=stdMat('pcvhedge',{color:0xdfe8cc,roughness:.9,envMapIntensity:0,map:ht,tile:.45},{noWet:true,key:'pcvPlain'});
    for(const sd of [-1,1])for(const x of [-1.47,1.47])for(const [z0,z1] of [[10.45,11.55],[12.45,17.2],[17.4,24.2]]){const L=z1-z0,h=.52+pcvRange(-.03,.03);
      SB.add(pcvRB(.46,h,L,.09,2),PCV.m.hedge,mtx(x,-.30+h/2,sd*(z0+z1)/2));} }
  // Nonoverlapping ground rectangles: paths occupy actual holes, not depth-offset decals.
  function lawn(x0,z0,x1,z1){const g=new THREE.PlaneGeometry(x1-x0,z1-z0),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(x0+u.getX(i)*(x1-x0))/5,(-z1+u.getY(i)*(z1-z0))/5);SB.add(g,PCV.m.lawn,mtx((x0+x1)/2,-.30,(z0+z1)/2,-PI/2));}
  lawn(-110,-110,-1.1,110);lawn(1.1,-110,110,110);lawn(-1.1,-110,1.1,-26.7);lawn(-1.1,-9.7,1.1,9.7);lawn(-1.1,26.7,1.1,110);
 for(const side of [-1,1]){const path=new THREE.PlaneGeometry(2.2,17),pu=path.attributes.uv;for(let i=0;i<pu.count;i++)pu.setXY(i,pu.getX(i)*1.5,pu.getY(i)*11);SB.add(path,PCV.m.flags,mtx(0,-.30,side*18.2,-PI/2));for(const x of [-2.1,2.1]){pcvBox('stone',x,-.22,side*12,.72,.16,.72);pcvBox('stone',x,.15,side*12,.52,.58,.52);pcvBox('stone',x,.47,side*12,.66,.08,.66);pcvBox('base',x,.52,side*12,.56,.03,.56);pcvLamp(x,.80,side*12,null);}}
 // Remove pale matte contamination only at cutout boundaries before generating alpha mips.
 function cleanTree(im){const [cv,g]=kitCv(im.width,im.height);g.drawImage(im,0,0);const data=g.getImageData(0,0,im.width,im.height),p=data.data,orig=new Uint8ClampedArray(p),w=im.width,h=im.height;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4;if(!orig[i+3])continue;const lo=Math.min(orig[i],orig[i+1],orig[i+2]),hi=Math.max(orig[i],orig[i+1],orig[i+2]);if(lo<155||hi-lo>70)continue;
   const edge=orig[i+3]<245||[-4,4,-w*4,w*4].some(d=>orig[i+d+3]<155);if(edge){p[i+3]=Math.min(p[i+3],100);p[i]=Math.min(p[i],85);p[i+1]=Math.min(p[i+1],100);p[i+2]=Math.min(p[i+2],62);}}
  g.putImageData(data,0,0);return cv;}
 const treeMaps={};
 const artT=artHas('trees')?(PCV.artT=[]):null,artK={plane:['linden','plane','chestnut'],bigTree:['oak','chestnut','plane','linden','birch']};
 for(const [k,n,rad] of [['plane',12,18],['bigTree',18,34],['willow',8,25],['cypress',18,50],['bigTree',34,78],['plane',30,60],['willow',24,32],['plane',30,45],['willow',20,13]]){
  const {im}=PCV.photo[k],g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);
  const m=new THREE.MeshStandardMaterial({map:treeMaps[k]||(treeMaps[k]=alphaMipTex(cleanTree(im),.38)),alphaTest:.44,side:THREE.DoubleSide,roughness:1,envMapIntensity:0,color:0x829477});m.name='pcvGarden'+k;m.alphaToCoverage=true;const obj=new THREE.InstancedMesh(g,m,n);obj.frustumCulled=false;
  for(let i=0;i<n;i++){const a=i*TAU/n+pcvRange(.07,.22),d=rad===13?pcvRange(13,16):rad+pcvRange(-2,4);let x=Math.cos(a)*d,z=Math.sin(a)*d;if(rad===13&&Math.abs(x)<3)x=(x<0?-1:1)*3.3;const h=rad===13?pcvRange(1.3,2.2):(k==='willow'&&rad===32||k==='plane'&&rad===45)?pcvRange(3.2,5.5):rad>55?pcvRange(8,15):pcvRange(7,12);if(artT&&artK[k]){const q=artK[k];artT.push({n:rad===45?'hornbeam':q[(i*7+rad)%q.length],x,y:-.32,z,h:h*(rad===45?1.15:1),flip:i%2===1,c:.92});}obj.setMatrixAt(i,mtx(x,-.29,z,0,Math.atan2(-x,-z),0,h*im.width/im.height*((rad===32||rad===45||rad===13)?1.9:1),h,1));}obj.instanceMatrix.needsUpdate=true;if(!(artT&&artK[k]))scene.add(obj);PCV.cards.push(m);
 }
 for(const side of [-1,1]){const z=side*28;pcvBox('house',0,2.35,z,12,5.2,5);pcvBox('stone',0,4.92,z,12.24,.24,5.18);
  for(const r of [-1,1])pcvBox('roof',0,5.49,z+r*1.40,12.55,.18,3.1,r*.32);
  pcvBox('roof',0,5.98,z,12.6,.12,.26);
  for(const x of [-5.65,5.65])pcvBox('stone',x,2.4,z-side*2.56,.28,4.85,.20);
  pcvBox('stone',0,.42,z-side*2.65,12.16,.27,.23);
  for(const x of [-4.4,-2.2,0,2.2,4.4])for(const y of [1.45,3.75]){const zz=z-side*2.70;
    // Frame and four inset panes, without a full overlapping backing box.
    for(const t of [-1,1]){pcvBox('stone',x+t*.515,y,zz,.10,1.64,.12);pcvBox('stone',x,y+t*.77,zz,.93,.10,.12);pcvBox('bronze',x+t*.42,y,zz,.09,1.44,.12);pcvBox('bronze',x,y+t*.675,zz,.75,.09,.12);}
    pcvBox('bronze',x,y,zz,.05,1.26,.12);pcvBox('bronze',x-.20,y,zz,.35,.04,.12);pcvBox('bronze',x+.20,y,zz,.35,.04,.12);
    for(const sx of [-1,1])for(const sy of [-1,1])pcvBox('window',x+sx*.20,y+sy*.325,zz,.35,.61,.12);}
 }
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
  PCV.flash=flash;U.uFlash.value=Math.max(U.uFlash.value,flash*.75);const light=ENV.sw.lanterns?(.58+.42*night)*(1-.30*dim):0;
  if(PCV.glass){const G=PCV.glass.material.uniforms;G.uFlash.value=flash;G.uWet.value=wet;G.uDay.value=1-night;G.uLamp.value=night*(ENV.sw.lanterns?1:0)*(1-.4*dim);}
  if(PCV.bolt)PCV.bolt.material.opacity=flash;
  if(wet>.1)U.uCloud.value=Math.max(U.uCloud.value,.98*wet);
  renderer.toneMappingExposure=(1.03+.22*night)*(1-.07*dim);
  hemi.color.setRGB(.54+flash*.30,.60+flash*.30,.73+flash*.26);hemi.intensity=.67-.50*night+.82*flash;
  U.uAmbCol.value.copy(hemi.color).multiplyScalar(hemi.intensity*.88);
  sunLight.intensity=sunLight.intensity*.17+flash*.85;
  for(const m of PCV.cards)m.color.setRGB(.65-.43*night+flash*.24,.73-.46*night+flash*.24,.62-.39*night+flash*.24);
  PCV.m.window.emissiveIntensity=.10+night*1.35;
  for(const p of PLIGHTS)p.L.intensity=p.mult*light*(.72+1.15*night)*(p.grp===0?(1-.55*dim):1);
  PCV.m.lamp.emissiveIntensity=light*(.65+.65*night);PCV.m.shade.emissiveIntensity=light*(.28+.43*night);
  U.uLightOn.value.set(light*(1-.78*dim),light,0,0);HALO_GRP.value.set(light*(1-.78*dim),light*.42,0,0);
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
  const wet=clamp(ENV.rain,0,1),out=sstep(9.3,10.6,Math.abs(camera.position.z));   // v89: out on the path the open rain is loud and the glass's drumming falls behind
  SND.rainG.gain.setTargetAtTime(.045*wet*(1+2.2*out),t,.3);a.roof.setTargetAtTime(.10*gust*wet*(1-.75*out),t,.4);a.rain.setTargetAtTime(.13*gust*wet*(1+.8*out),t,.5);a.wind.setTargetAtTime(.055*gust*wet,t,.7);
  if(PCV.thunder>=0&&ENV.time>=PCV.thunder){PCV.thunder=-1;a.rumble.cancelScheduledValues(t);a.rumble.setValueAtTime(.001,t);a.rumble.linearRampToValueAtTime(.22,t+.55);a.rumble.exponentialRampToValueAtTime(.025,t+3.6);a.rumble.exponentialRampToValueAtTime(.001,t+7);}
}
function pcvSpots(){return [
  {id:'pcv-entrance',name:'The Palm Court',cap:'An English country estate, 1895. Rain patters against the vaulted glass.',p:[0,-7.3],look:[0,2.45,4.8]},
  {id:'pcv-tea',name:'Tea by the glass',cap:'A wicker settee, an unfinished book and a cup of tea while the storm passes.',p:[-3.25,-4.15],y:1.32,look:[-6.0,1.13,-4.15],seat:true,walk:[-2.20,-3.20],cut:true},
  {id:'pcv-roof',name:'Under the vault',cap:'Look up to see the rain running over the curved iron ribs.',p:[0,0],look:[0,5.9,1.6]},
  {id:'pcv-read',name:'The reading corner',cap:'Warm lantern light and the low roll of distant thunder.',p:[3.25,4.35],y:1.32,look:[6.1,1.13,4.35],seat:true,walk:[2.15,3.38],cut:true},
  {id:'pcv-doors',name:'The garden doors',cap:'The doors stand open to the storm. Step down onto the path and into the rain.',p:[0,6.5],look:[0,1.9,15]},
  {id:'pcv-garden',name:'In the rain',cap:'Out on the garden path, the glasshouse glows through the downpour.',p:[0,16.2],look:[0,3.1,0]}
];}
function pcvPlan(){const [cv,g]=kitCv((PLAN.x1-PLAN.x0)*PLAN.ppm,(PLAN.z1-PLAN.z0)*PLAN.ppm);g.fillStyle='#354940';g.fillRect(0,0,cv.width,cv.height);g.scale(PLAN.ppm,PLAN.ppm);g.translate(-PLAN.x0,-PLAN.z0);g.fillStyle='#9d927f';for(const sd of [-1,1])g.fillRect(-1.1,sd>0?9.6:-24.6,2.2,15);g.fillStyle='#b6ac98';g.fillRect(-6,-9.6,12,19.2);g.fillStyle='#4f6550';for(const r of COLL.circ){g.beginPath();g.arc(r.x,r.z,r.r,0,TAU);g.fill();}g.fillStyle='#8c6a49';for(const r of COLL.rect){g.save();g.translate(r.x,r.z);g.rotate(-r.rot);g.fillRect(-r.hw,-r.hd,r.hw*2,r.hd*2);g.restore();}PLAN.img=cv;return cv;}
function pcvStart(){
  setMode('walk');const s=pcvSpots()[0];WALK.x=s.p[0];WALK.z=s.p[1];WALK.y=1.6;[WALK.yaw,WALK.pitch]=yawPitchOf(poseOf(s).q);WALK.seat=null;TOUR.i=0;
  ENV.sunset=null;ENV.hour=20.8;ENV.rate=0;if(typeof uiTime==='function')uiTime();
}
defineLoc({
  id: 'conservatory', name: 'The Palm Court', short: 'A Victorian conservatory in a thunderstorm', brand: 'The Palm Court', title: 'The Palm Court · 1895',
  blurb: 'A private Victorian glasshouse during a summer thunderstorm. Wander beneath the soaring ivory ironwork, past palms, ferns and flowers, or settle into a wicker settee with tea as rain runs down the glass and thunder rolls across the estate.',
  lat:51.2,lon:-.6,tz:1,bearing:180,doy:223,startHour:20.8,morningHour:9,weather:'rain',exposure:1,quiet:true,
  site:{x0:-6.2,z0:-9.8,x1:6.2,z1:9.8},nav:{x0:-6.2,z0:-24.6,res:.10,nx:124,nz:492,R:.24},plan:{x0:-6.5,z0:-24.8,x1:6.5,z1:24.8},
  spotIds: ['pcv-entrance','pcv-tea','pcv-roof','pcv-read','pcv-doors','pcv-garden'],
  // v89: out through either pair of garden doors, over the threshold, down the step and along the flagged path
  surfaceY:(x,z)=>{const a=Math.abs(z);return a<9.9?0:a<10.25?-.15:-.30;},walkable:(x,z)=>(Math.abs(x)<5.74&&Math.abs(z)<9.27)||(Math.abs(x)<.95&&Math.abs(z)<24.3),
  stages:[['Loading photographic materials',4,pcvPhotos],['Polishing the ironwork',5,()=>{genWaterNormal();genWoodFine();genStucco();genFabric();genFoliage();genBark();genLabels();makeMaterials();pcvMat();}],
    ['Raising the glasshouse',9,pcvShell],['Arranging the drawing room',6,pcvFurniture],['Planting the palm court',8,pcvPlants],['Gathering the storm',4,pcvOutside]],
  start:pcvStart,spots:pcvSpots,tourDwell:20,seats:()=>[{id:'main',label:'Tea by the glass',spot:'pcv-tea'},{id:'reading',label:'The reading corner',spot:'pcv-read'}],
  walkHint:'Drag to look up at the glass roof, tap the floor to wander, or tap a lantern to dim the lights.',
  turnDown:{el0:-4,el1:-9,msg:'The lanterns soften as night settles over the glasshouse.'},
  groupNames:{string:'Roof lights',lanterns:'Lanterns',barlamps:'Reading lights'},
  music:'none',ambience:'conservatory',soundInit:pcvSound,soundUpdate:pcvSoundUpdate,
  plights:[['pcvTea',4.2,1,.95,0xffca91],['pcvRead',4.2,1,.95,0xffca91],['pcvRidge',10,0,1.85,0xffc184],['pcvWest',5,1,.85,0xffc184],['pcvEast',5,1,.85,0xffc184],['pcvEntry',7,1,1.20,0xffc68b]],
  envPost:pcvEnv,qaKeys:[['entrance',[0,-7.3]],['centre',[0,0]],['doors',[0,7.55]],['garden',[0,16]],['tea',[-2.20,-3.20]],['read',[2.15,3.38]]],
  qaWalk:[0,-7.3],rainCover:()=>[-6,-9.6,6,9.6,7.5],planImage:pcvPlan,sceneEnv:false,shadowR:12,lightsEl:6,recenterYaw:0,
  timeChips:[['now','As it is'],['afternoon','Stormy afternoon'],['dusk','Storm at dusk'],['night','Midnight storm']],
  timeMap:{afternoon:15.5,dusk:20.8,night:23.5},xrTimes:()=>[['Stormy afternoon',15.5],['Storm at dusk',20.8],['Midnight storm',23.5]]
});
