// SS Aurora • original eastbound liner, September 1936. Metres. Looking aft is -Z (west).
// The ship, viewer and horizon stay level. Only the sea and the distant traffic move.
const AU = { m: {}, sea: null, audio: null, width: 8.4, length: 9.6, railZ: -2, curve: 8.6 };
async function auPhotos() {
  const surface = (key, relief, roughness) => ['au' + key, { k: relief, rough: phRough(roughness, .1) }];
  await phLoad(LIB_TEXP, {
    mahog: surface('Wood', .48, .29), burl: surface('Walnut', .42, .37),
    linen: surface('Linen', .55, .84), velvet: surface('Velvet', .58, .81),
    marble: surface('Marble', .24, .23), brass: surface('Brass', .18, .25)
  }, {});
  await phLoad(EX_TEXP, { planks: surface('Teak', .57, .47) }, {});
}
// Local +Z faces the room. The static builder merges every piece of one finish into one draw.
function auFrame(x = 0, y = 0, z = 0, yaw = 0) {
  const put = kitP(SB, x, y, z, yaw), M = AU.m, resolve = m => typeof m === 'string' ? M[m] : m;
  return {
    put: (m, g, ...args) => put(g, resolve(m), ...args),
    box: (m, a, b, c, w, h, d, r, rx, ry, rz) =>
      put(r ? roundBoxG(w, h, d, r, r < .03 ? 1 : 2) : boxG(w, h, d), resolve(m), a, b, c, rx, ry, rz),
    cyl: (m, a, b, c, r, h, n = 20, rb = r, rx, ry, rz) =>
      put(cylG(r, rb, h, n), resolve(m), a, b, c, rx, ry, rz),
    turn: (m, a, b, c, pts, n) => put(latheG(pts, n), resolve(m), a, b, c),
    ring: (m, a, b, c, r, t, face, seg = 32) =>
      put(new THREE.TorusGeometry(r, t, t < .03 ? 4 : 6, seg), resolve(m), a, b, c, face ? 0 : PI / 2),
    panel: (m, a, b, c, w, h, rx = 0, ry = 0, rz = 0) =>
      put(new THREE.PlaneGeometry(w, h), resolve(m), a, b, c, rx, ry, rz)
  };
}
function auPaint(name, w, h, draw, props) {
  const [cv, g] = kitCv(w, h);
  const rect = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x,y,a,b); };
  const disc = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); };
  const path = (c, pts, weight) => {
    g.beginPath(); for (const p of pts) g.lineTo(...p);
    if (weight) { g.lineWidth = weight; g.strokeStyle = c; g.stroke(); }
    else { g.closePath(); g.fillStyle = c; g.fill(); }
  };
  const text = (c, s, x, y, height, face = 'serif') => {
    g.font = height + 'px ' + face; g.textAlign = 'center'; g.fillStyle = c; g.fillText(s, x, y);
  };
  draw(g,rect,disc,path,text);
  const t = canvasTex(cv);
  AU.m[name] = stdMat('au' + name, Object.assign({ map: t, roughness: .56, cast: false, envMapIntensity: .24 }, props), {noWet: true, key:'auPrint'});
}
function auPrints() {
  const gold = '#ebc887', ink = '#10252b', ivory = '#f9edd2', copper = '#a75b39';
  // A single commissioned carpet, including a woven border and an eight-point compass rose.
  auPaint('rug',1536,1024,(g,R,D,P,T) => {
    R('#193b41',0,0,1536,1024);
    for (let row=0; row<13; row++) for(let i=0; i<17; i++) {
      const x = (i + (row%2)/2)*96, y = row*80;
      for (const r of [18,32,46,60]) {
        g.beginPath(); g.arc(x,y,r,-2.53,-.61); g.lineWidth = 3; g.strokeStyle = r===60 ? '#956d49' : '#356064'; g.stroke();
      }
      P('#b38750',[[x-3,y],[x,y-52],[x+3,y]]);
    }
    for (const [n,c] of [[0,ink],[9,gold],[14,copper],[19,ink],[47,gold],[52,ink],[59,'#b08254']]) {
      g.strokeStyle=c; g.lineWidth= n===19?54:7; g.strokeRect(n,n,1536-2*n,1024-2*n);
    }
    for(let x=48;x<1530;x+=48) for(const y of [27,997])
      P(gold,[[x-21,y],[x,y-11],[x+21,y],[x,y+11],[x-21,y]],2.5);
    g.translate(768,512);
    for(const [r,c] of [[231,ink],[219,gold],[214,copper],[201,gold],[193,ink],[157,'#24545a'],[144, ink]]) D(c,0,0,r);
    for(let i=0;i<32;i++){
      const r=i%4===0?196:i%2===0?148:108;
      P(i%2?copper:gold,[[0,-r],[15,-32],[0,0]]); P(i%2?gold:'#be8456',[[0,-r],[-15,-32],[0,0]]);
      P(gold,[[0,-199],[0,-185]],2);g.rotate(TAU/32);
    }
    D(gold,0,0,45);D(copper,0,0,38);D(ink,0,0,29);D(gold,0,0,11);
    let seed=97;
    const data=g.getImageData(0,0,1536,1024), px=data.data;
    for(let i=0;i<px.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const f=.84+.32*(seed/4294967296); for(let k=0;k<3;k++) px[i+k]*=f;}
    g.putImageData(data,0,0);
  }, {roughness:.96,envMapIntensity:.12});
  auPaint('stripe',512,512,(g,R)=>{
    R(ivory,0,0,512,512);
    for(let i=0;i<512;i+=64){R('#1d3852',i,0,28,512); R('#bd9152',i+32,0,3,512);}
    for(let i=0;i<512;i+=3) R('#80684625',0,i,512,1);
  }, {roughness:.85, cast:true});
  // Two destination posters paired on the forward bulkhead. No external fonts or images.
  for (let k=0;k<2;k++) auPaint('poster'+k,512,768,(g,R,D,P,T)=>{
    R(ivory,0,0,512,768);R(k?'#265f74':'#ca6041',17,17,478,734);
    D(k?'#f8c466':'#f7c88f',k?350:178,285,119);
    if (!k) {
      for(let i=0;i<11;i++){const x=17+i*44,h=140+Math.abs(Math.sin(3+i*7))*180;
        R('#824142',x,581-h,38,h);R('#824142',x+7,562-h,24,28);}
      for(let i=0;i<5;i++){R(ink,90+i*66,385-i*32,76,225+i*32);R(ink,97+i*66,354-i*32,60,44);}
      R(ink,379,143,13,126);R(ink,384,93,3,58);R(ink,366,188,38,81);
      for(let i=0;i<23;i++) for(let j=0;j<7;j++) if((5*i+j*2)%7<3) R(gold,113+i*13,420+j*19,6,10);
    } else {
      for(let s of [-1,1]){const x=256+s*123;
        R(ink,x-42,276,84,310); P(ink,[[x-59,277],[x,171],[x+59,277]]);
        for(let i of [-1,1]){R(ink,x+i*39-9,209,18,172);P(ink,[[x+i*39-14,209],[x+i*39,151],[x+i*39+14,209]]);}
        R('#ac7141',x-21,287,23,215);R(ink,x-9,300,8,238);
        P(ink,[[x,244],[x+154*s,470]],10);}
      R(ink,20,447,472,28);R(ink,153,271,206,23);
    }
    R('#152e3d',17,544,478,207);for(let i=0;i<10;i++) R('#e29f64',258+Math.sin(i*8)*49-i*7,545+i*7,45+i*8,3);
    T(ivory,k?'L O N D O N':'N E W  Y O R K',256,682,k?54:45);
    T(gold,'A U R O R A    •    A T L A N T I C',256,723,18,'sans-serif');
  });
  auPaint('badge',1024,192,(g,R,D,P,T)=>{
    R(ink,0,0,1024,192);
    for(const y of [6,182]) R(gold,0,y,1024,4);
    T(gold,'A U R O R A',512,125,103);
    for(const s of [-1,1])for(let i=-1;i<=1;i++) R(gold,512+s*354,86+i*16,s*(110-28*Math.abs(i)),5);
  });
  auPaint('door',1024,192,(g,R,D,P,T)=>{
    R(ink,0,0,1024,192);
    for(const y of [10,180])R(gold,15,y,994,3);
    T(ivory,'M E R I D I A N   R O O M',512,118,66);
  });
  auPaint('crewPlate',512,150,(g,R,D,P,T)=>{
    R('#14272a',0,0,512,150);
    g.strokeStyle='#bda87f';g.lineWidth=5;g.strokeRect(9,9,494,132);
    T('#f4ebce','CREW ONLY',256,102,67,'sans-serif');
    D('#bda87f',30,75,7);D('#bda87f',482,75,7);
  });
  auPaint('nightCard',512,300,(g,R,D,P,T)=>{
    R('#e9d4a5',0,0,512,300);
    g.strokeStyle='#845c35';g.lineWidth=3;g.strokeRect(14,14,484,272);
    T('#634627','S. S. AURORA',256,86,34);
    T('#263638','Good night',256,177,62);
    T('#634627','FROM THE MERIDIAN ROOM',256,235,22);
  });
  auPaint('menu',384,512,(g,R,D,P,T)=>{
    R('#f2deb0',0,0,384,512);
    g.strokeStyle='#aa6c38';g.lineWidth=4;g.strokeRect(21,21,342,470);
    T('#5d352a','MERIDIAN ROOM',192,104,32);
    T('#92713a','EVENING SERVICE',192,140,20);
    R('#92713a',118,162,148,3);
    T('#2b211c','Sidecar',192,221,27);
    T('#2b211c','French 75',192,266,27);
    T('#2b211c','Brandy Alexander',192,311,27);
    T('#2b211c','Ginger cordial',192,356,27);
    T('#92713a','AURORA',192,439,22);
  });
  auPaint('paper',512,384,(g,R,D,P,T)=>{
    R('#dfcfab',0,0,512,384);
    T('#231f1b','THE ATLANTIC POST',256,58,43);
    T('#504537','THURSDAY  17 SEPTEMBER  1936',256,90,18);
    R('#504537',18,103,476,2);
    T('#231f1b','A WIRE FROM SHORE',256,143,26);
    for(let x=22;x<450;x+=160)for(let y=167;y<371;y+=9)
      R('#6a5b49',x,y,130-((x+y*13)%33),2);
    R('#ae9d7e',0,245,512,3);
  });
  auPaint('card',512,336,(g,R,D,P,T)=>{
    R('#f8e6c3',0,0,512,336);
    g.strokeStyle=copper; g.lineWidth=3; g.strokeRect(10,10,492,316);
    T(copper,'S. S.   A U R O R A',256,61,33);
    T(ink,'Thursday,  17 September 1936',256,103,21);
    R(copper,174,124,164,2);
    T(ink,'Meet me on the boat deck',256,180,32);
    T(ink,'just before the sun goes down.',256,224,29);
    T(copper,'—  H.',360,284,30);
  });
}
function auMaterials() {
  const M=AU.m;
  function plain(n,color,roughness,extra) {
    M[n]=stdMat('au'+n,Object.assign({color,roughness,envMapIntensity:.55},extra),{noWet:true,key:'auSolid'});
  }
  function photo(n,t,tile,tint,roughness,extra) {
    const tex=TEX['au'+t];
    M[n]=stdMat('au'+n,Object.assign({tile,color:tint,roughness,envMapIntensity:.48},
      tex ? {map:tex.map,normalMap:tex.normal,normalScale:new THREE.Vector2(.56,.56)} : {},extra),{noWet:true,key:'auFinish'});
  }
  photo('wood','Wood',1.72,0xffe6ce,.29);
  photo('rail','Teak',2.2,0xb9aa8c,.46,{envMapIntensity:.27});
  photo('throw','Linen',.52,0x68918a,.88,{side:THREE.DoubleSide});
  plain('rope',0xb69c76,.91);
  plain('paperEdge',0xd5c49f,.91);
  // In boxG’s metric layout U follows the long dimension of the upright.
  const [grain,ctx]=kitCv(512,512);
  const pixels=ctx.createImageData(512,512);
  for(let y=0;y<512;y++){
    for(let x=0;x<512;x++){
      const u=x*TAU/512,v=y*TAU/512;
      const bent=v+.010*Math.sin(u)+.0035*Math.sin(3*u+v);
      const grainValue=3.5*Math.sin(bent*24)+2.8*Math.sin(bent*61+.2*Math.sin(u))
        +1.6*Math.sin(bent*127)+1.6*Math.cos(bent*4);
      const idx=(y*512+x)*4;
      pixels.data[idx]=124+grainValue*1.35;
      pixels.data[idx+1]=76+grainValue;
      pixels.data[idx+2]=53+grainValue*.76;
      pixels.data[idx+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
  const fineGrain=canvasTex(grain);
  fineGrain.wrapS=fineGrain.wrapT=THREE.RepeatWrapping;
  M.veneer=stdMat('auveneer',{tile:1.78,map:fineGrain,color:0xffefdb,roughness:.51,envMapIntensity:.28},
    {noWet:true,key:'auFinish'});
  plain('crew',0x62777c,.66);
  plain('chocolate',0x40251b,.57);
  plain('bootStripe',0x404444,.70);
  plain('portGlass',0xb3c9cc,.18,{transparent:true,opacity:.13,depthWrite:false,cast:false,envMapIntensity:1.2});
  plain('cabinWall',0x674838,.69,{emissive:col(0xe5a45a),emissiveIntensity:0});
  plain('cabinLamp',0xc1a176,.54,{emissive:col(0xffab50),emissiveIntensity:0});
  photo('burl','Walnut',1.42,0xe8bea0,.32);
  photo('gold','Brass',.64,0xffe1b1,.28,{metalness:.63,envMapIntensity:.82});
  photo('stone','Marble',1.2,0xfde6c9,.25);
  photo('cream','Linen',.65,0xfff3dc,.83);
  photo('ruby','Velvet',.9,0xf1a7a4,.79);
  photo('teak','Teak',.884,0xe4e9d6,.52);
  plain('jade',0x155257,.54); plain('ink',0x121e27,.29,{metalness:.26});
  plain('hull',0xfff2d7,.46); plain('red',0xbd3825,.45);
  plain('citrus',0xf78a19,.48); plain('drink',0xda5926,.19,{emissive:col(0xe46717),emissiveIntensity:.09});
  plain('trim',0xe3ae5d,.23,{metalness:.52,envMapIntensity:.87});
  plain('glass',0xf2ede1,.09,{transparent:true,opacity:.32,depthWrite:false,cast:false,envMapIntensity:1.1});
  for(const n of ['port','ceiling','bar','deck','far'])
    plain(n,0xffecc3,.36,{emissive:col(n==='bar'?0xffa44a:0xffcb83),emissiveIntensity:0,cast:false});
  auPrints();
}
