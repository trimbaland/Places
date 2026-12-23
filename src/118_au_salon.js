// The Meridian Room. Open centre doors and a 2.4 m clear path between the two seating groups.
function auPier(f,x){
  f.box('veneer',x,1.79,0,.45,3.59,.36);
  for(const s of [-1,1]){
    f.box('ink',x+s*.212,1.79,.194,.064,3.52,.065);
    f.box('trim',x+s*.172,1.81,.213,.019,3.4,.021);
  }
  for(const y of [.15,3.35]) f.box('gold',x,y,.191,.476,.087,.076);
  for(let i=-2;i<=2;i++) f.cyl('gold',x+i*.059,1.88,.202,.022,2.72,8);
  f.box('wood',x,2.15,.257,.315,.89,.086,.023);
  for(let i=-1;i<=1;i++){
    const h=.50-.126*Math.abs(i);
    f.cyl('port',x+i*.113,2.06+h/2,.344,.048,h,10);
    for(const y of [2.045,2.067+h])f.cyl('trim',x+i*.113,y,.344,.054,.033,10);
  }
  f.box('gold',x,1.94,.317,.318,.15,.143,.026);
}
function auWindow(f,x,w){
  f.box('wood',x,.339,0,w-.032,.68,.237);
  f.box('burl',x,.346,.127,w-.14,.485,.038);
  f.box('wood',x,3.245,0,w-.032,.775,.237);
  f.box('ink',x,3.21,.127,w-.08,.477,.024);
  for(const y of [.102,.588,2.98,3.438])f.box('trim',x,y,.149,w-.12,.022,.012);
  for(const y of [.689,2.858]){
    f.box('gold',x,y,0,w-.041,.059,.312);
    f.box('wood',x,y+.045,0,w-.047,.032,.361);
  }
  // Gilded fan motif over the glass.
  for(let i=-6;i<=6;i++) {
    const x1=i*w*.069;
    f.box('gold',x+x1*.605,3.252,.173,.012,Math.hypot(x1,.416)*.79,.016,0,0,0,-Math.atan2(x1,.416));
  }
  for(const side of [-1,1]){
    const k=x+side*w*.370;
    f.box('wood',k,1.784,0,.068,2.12,.152);
    f.box('gold',k,1.784,.082,.026,2.105,.018);
  }
  f.box('gold',x,2.558,0,w,.046,.126);
  f.panel('glass',x,1.766,.011,w,2.09);
}
function auSalon() {
  const f=auFrame();
  cover(-6,0,6,9,()=>3.59,.9);
  cover(-6.42,-1.02,6.42,9,()=>3.62,1.1);
  cover(-8.36,4.42,-6.44,9.40,()=>3.64,.75);
  cover(6.44,4.42,8.36,9.40,()=>3.64,.75);
  f.box('wood',0,.011,4.51,11.88,.02,8.90);
  f.panel('rug',0,.030,3.688,10.12,6.66,-PI/2);
  f.box('teak',0,.027,.054,2.31,.046,.37);
  f.box('trim',0,.027,-.11,2.18,.014,.028);
  pool(0,-.55,2.35,1.14,2);
  // Recessed ceiling, concentric coves and a stepped fluted-glass pendant.
  f.box('cream',0,3.588,4.48,11.98,.07,9.03);
  for(const [w,d,y,h,m] of [[11.73,8.7,3.38,.265,'burl'],[11.46,8.45,3.32,.057,'trim'],[11.24,8.23,3.41,.095,'ceiling'],[11,8,3.493,.096,'wood'],[10.58,7.58,3.515,.037,'gold']]){
    for(const s of [-1,1]){
      f.box(m,s*w/2,y,4.48,.168,h,d+.16);
      f.box(m,0,y,4.48+s*d/2,w-.169,h,.159);
    }
  }
  const l=auFrame(0,0,3.98);
  for(const r of [1.68,1.57,1.09,.97])l.ring('trim',0,3.54,0,r,.025,false,64);
  for(let j=0;j<24;j++){
    const a=j*TAU/24;
    l.box('gold',Math.sin(a)*1.27,3.54,Math.cos(a)*1.27,.038,.027,.471,0,0,a);
  }
  for(const [y,r,h,n] of [[3.288,1.01,.256,36],[3.022,.743,.24,28],[2.796,.468,.186,18]]){
    l.cyl('ceiling',0,y,0,r,h,n);
    for(const b of [-1,1])l.cyl('gold',0,y+b*h/2,0,r+.035,.041,n);
    for(let j=0;j<n;j++){
      const a=j*TAU/n;
      l.cyl('trim',r*Math.sin(a),y,r*Math.cos(a),.016,h-.016,6);
    }
  }
  l.cyl('ceiling',0,2.653,0,.352,.083,32);
  l.put('gold',ellG(.085,.075,.085,14,7),0,2.60,0);
  PL.auPendant=[0,2.44,3.98];halo(0,2.78,3.98,2,[1,.71,.42],1);
  hitBox('Chandelier',0,3.056,3.98,2,.93,2,'lanterns');
  pool(0,3.98,4.5,.79,1);
  for(const s of [-1,1]){
    auPier(f,s*1.412);auPier(f,s*5.607);
    auWindow(f,s*3.51,3.735);
    // The doors are pocketed into the two inner piers.
    f.box('hull',s*5.894,1.799,0,.232,3.59,.26);
    f.cyl('gold',s*1.221,1.20,-.212,.031,.61,12);
    f.cyl('deck',s*1.422,2.185,-.303,.103,.493,16);
    for(const y of [1.935,2.435])f.cyl('gold',s*1.422,y,-.303,.132,.056,16);
    halo(s*1.422,2.2,-.368,.75,[1,.67,.29],0);pool(s*1.422,-.21,2.07,.69,0);
    hitBox('Promenade lights',s*1.422,2.17,-.335,.31,.65,.31,'string');
    const W=auFrame(s*5.99,0,0,-s*PI/2);
    W.box('wood',s*.308,1.785,0,.478,3.552,.349);
    W.box('gold',s*.461,1.797,.184,.028,3.551,.022);
    for(const d of [3.16,6.02,8.875]){
      auPier(W,s*d);halo(s*5.59,2.31,d,.64,[1,.55,.32],1);pool(s*5.38,d,2.11,.62,1);
      hitBox('Wall lamps',s*5.59,2.31,d,.34,.82,.43,'lanterns');
    }
    for(const d of [1.73,4.59,7.45]){
      auWindow(W,s*d,2.40);
      pool(s*6.84,d,1.53,1.15,2);
    }
    pool(s*3.51,-.87,2.64,1.16,2);
    const b=auFrame(s*4.704,0,8.852,PI);
    b.box('burl',0,1.794,0,2.48,3.564,.19);
    b.box('ink',0,1.91,.135,1.32,1.91,.083);
    b.box('gold',0,1.91,.195,1.265,1.855,.043);
    b.panel(s===1?'poster0':'poster1',0,1.91,.227,1.16,1.74);
    b.box('gold',0,2.945,.32,1.03,.077,.12,.02);
    b.box('port',0,2.891,.32,.95,.025,.09);
  }
  f.box('wood',0,3.207,0,2.387,.804,.288);
  f.panel('door',0,3.19,.151,2.10,.392);
  f.panel('door',0,3.19,-.151,2.10,.392,0,PI);
  // Twin bands of metal along the promenade and individual lights under the eaves.
  for(const s of [-1,1]){
    for(const y of [.12,.583,3.07,3.39])f.box('trim',s*3.541,y,-.134,3.653,.019,.02);
    for(const z of [4.64,7.48]){
      const x=s*7.03;
      f.cyl('gold',x,3.589,z,.237,.068,20);
      f.cyl('deck',x,3.525,z,.186,.074,20);
      pool(x,z,2.21,.66,0);
      halo(x,3.455,z,.45,[1,.6,.24],0);
    }
    for(const x of [s*3.51,s*5.65]){
      f.cyl('gold',x,3.591,-.64,.194,.061,20);
      f.cyl('deck',x,3.535,-.64,.155,.057,20);
      pool(x,-.69,2.31,.53,0);
    }
  }
  auBar();
  for(const s of [-1,1]){
    auSofa(s*4.96,3.82,-s*PI/2);
    auClub(s*2.582,2.50,s*.68);
    auClub(s*2.582,5.055,s*2.43);
    auTable(s*3.465,3.75,false);
  }
}
function auClub(x,z,yaw) {
  const f=auFrame(x,0,z,yaw);
  f.cyl('gold',0,.115,0,.434,.139,28);
  f.cyl('ink',0,.203,0,.472,.08,28);
  f.box('ruby',0,.319,0,.936,.251,.882,.105);
  f.box('ruby',0,.478,.086,.747,.175,.679,.079);
  f.box('ruby',0,.764,-.335,.892,.687,.212,.092,-.14);
  for(let i=-3;i<=3;i++)f.box('ruby',i*.108,.836,-.283,.113,.537,.16,.055,-.14);
  for(const s of [-1,1]){
    f.box('ruby',s*.419,.534,-.017,.167,.494,.902,.075,-.04);
    f.box('wood',s*.425,.771,-.012,.148,.069,.832,.032);
    f.box('trim',s*.425,.734,-.012,.156,.014,.816);
  }
  colCirc(x,z,.555,'chair');aoBlob(x,z,.62,.58,.55,yaw);
}
function auSofa(x,z,yaw) {
  const f=auFrame(x,0,z,yaw);
  f.box('ink',0,.147,0,3.06,.203,.95,.06);
  f.box('gold',0,.249,0,3.07,.047,.96,.02);
  f.box('jade',0,.368,0,3.13,.203,.97,.088);
  f.box('wood',0,.828,-.416,3.13,1.055,.16,.066,-.07);
  for(let i=-9;i<=9;i++) f.box('jade',i*.158,.901,-.287,.165,.901,.204,.072,-.096);
  for(let i=-1;i<=1;i++)f.box('jade',i*.906,.529,.104,.903,.179,.721,.078);
  for(const s of [-1,1]){
    f.box('jade',s*1.465,.594,0,.202,.653,.971,.087);
    f.box('wood',s*1.47,.913,.005,.191,.077,.926,.037);
    f.box('cream',s*1.045,.813,.031,.499,.478,.191,.092,-.32,0,s*.2);
  }
  colRect(x,z,1.58,.533,yaw,'bench');aoBlob(x,z,1.64,.69,.55,yaw);
}
function auBar() {
  const f=auFrame(0,0,8.77,PI);
  f.box('wood',0,1.796,0,7.04,3.61,.42);
  f.box('ink',0,2.12,.23,6.72,2.48,.08);
  // A rising sun in brass marquetry. Its stepped wings carry the decanters.
  const rose=auFrame(0,1.42,8.458,PI);
  for(let i=-12;i<=12;i++){
    const a=i*.115, len=Math.min(1.91/Math.cos(a),1.29/Math.max(.01,Math.abs(Math.sin(a))));
    const r=(len+.52)*.5;
    rose.box(i%2?'gold':'trim',r*Math.sin(a),r*Math.cos(a),0,i%2?.024:.061,len-.52,.036,0,0,0,-a);
  }
  for(const r of [.541,.63,.92,1.198]) rose.ring('gold',0,0,.039,r,.025,true,48);
  rose.cyl('bar',0,0,.055,.515,.096,40,.515,PI/2);
  rose.ring('trim',0,0,.099,.503,.025,true,40);
  f.box('ink',0,2.228,.381,1.827,.356,.044,.009);
  f.panel('badge',0,2.228,.408,1.79,.336);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=(1.39+i*.094)*s;
      f.box('gold',x,2.02,.345,.042,2.355-i*.2,.14);
    }
    f.box('burl',s*3.257,1.817,.348,.387,3.546,.49);
    for(const j of [-1,0,1])f.cyl('trim',s*3.25+j*.105,1.931,.606,.031,2.887,8);
    for(let i=0;i<3;i++){
      const y=1.306+i*.589;
      f.box('wood',s*2.312,y,.457,1.523,.086,.344);
      f.box('bar',s*2.312,y+.083,.322,1.41,.087,.064);
      f.box('trim',s*2.312,y+.009,.645,1.525,.034,.027);
      const stock=[
        [[1.74,1.96,2.34,2.54,2.84],[1.77,2.04,2.22,2.72],[1.81,1.99,2.17,2.52,2.81]],
        [[1.73,2.16,2.35,2.62,2.83],[1.81,2.08,2.46,2.65],[1.74,2.03,2.25,2.57,2.81]]
      ][s===1?0:1][i];
      for(const [j,bottleX] of stock.entries()){
        const x=s*bottleX,h=.273+.054*((i*7+j*3+(s<0?2:0))%4);
        const depth=j%3===1?.521:.472, broad=j%4===2?.082:.062;
        const m=['jade','drink','ruby','ink'][(i+j+(s<0?1:0))%4];
        f.turn(m,x,y+.043,depth,[[0,0],[broad*.92,0],[broad,.022],[broad*.97,h*.61],
            [.029,h*.73],[.026,h],[0,h]],12);
        f.cyl('gold',x,y+h+.043,depth,.030,.041,10);
        f.cyl(j%3===2?'paperEdge':'cream',x,y+.149,depth,broad+.001,.064+j%2*.019,12);
      }
    }
    PL[s===1?'auBackL':'auBackR']=[-s*2.292,2.18,7.62];pool(s*2.29,7.81,2.3,.88,3);
  }
  f.box('ink',0,.544,1.73,6.08,1.044,.817,.095);
  f.box('burl',0,.563,2.12,5.91,.912,.101,.04);
  for(let j=-28;j<=28;j++)f.cyl('gold',j*.102,.559,2.174,.016,.889,7);
  for(const y of [.12,.985])f.box('gold',0,y,2.177,5.956,.068,.053);
  f.box('bar',0,1.012,2.205,5.921,.031,.048);
  f.box('gold',0,1.061,1.767,6.343,.064,1.076,.028);
  f.box('stone',0,1.121,1.767,6.354,.079,1.101,.032);
  f.cyl('gold',0,.229,2.375,.032,5.864,12,.032,0,0,PI/2);
  for(const x of [-2.79,-.93,.93,2.79])f.cyl('gold',x,.229,2.245,.021,.28,9,.021,PI/2);
  colRect(0,7.49,3.18,1.116,0,'counter');
  for(const x of [-1.858,-.633,.633,1.858]){
    const q=auFrame(x,0,5.997);
    q.turn('gold',0,.032,0,[[0,0],[.202,0],[.211,.034],[.068,.096],[.047,.584],[.147,.64],[0,.647]],16);
    q.ring('trim',0,.31,0,.191,.017);
    for(const a of [0,PI/2])q.box('gold',0,.31,0,.381,a?.019:.013,.018,0,0,a);
    q.cyl('gold',0,.677,0,.255,.067,22);
    q.cyl('ruby',0,.772,0,.251,.139,22,.268);
    colCirc(x,5.997,.27,'stool');aoBlob(x,5.997,.34,.34,.49);
  }
  auDrink(.731,1.161,6.806);auDrink(1.59,1.161,6.954);
  const tray=auFrame(-1.78,1.160,6.77,.21);
  tray.box('gold',0,.019,0,.638,.034,.398,.014);
  tray.box('rail',0,.037,0,.594,.013,.348,.010);
  for(const x of [-.297,.297]){
    tray.box('trim',x,.057,0,.039,.026,.192,.009);
  }
  for(const x of [-.198,-.063,.069]){
    tray.turn('cream',x,.044,.031,[[.029,0],[.037,.009],[.04,.041],[.053,.063],[.048,.067],[.036,.059],[.026,.016]],16);
    tray.ring('gold',x+.055,.078,.031,.023,.004,true,12);
  }
  tray.box('paperEdge',.169,.054,-.043,.170,.019,.218,.006);
  tray.panel('menu',.169,.066,-.043,.156,.201,-PI/2,.075);
  tray.box('paperEdge',-.129,.055,-.109,.223,.016,.098,.006,0,-.08);
  tray.panel('nightCard',-.129,.065,-.109,.218,.095,-PI/2,-.08);
  tray.box('chocolate',.035,.068,-.125,.055,.035,.055,.012,0,.3);
  tray.box('gold',.035,.076,-.125,.025,.022,.056,.007,0,.3);
  kitFlowers(SB,-2.617,1.162,7.024,1.21,'grand');
  if(photoPut('camera',-3.05,0,-8.9,PI-.25,1))colCirc(-3.05,-8.9,.34,'camera');   // a passenger's plate camera, set up for the sunset
  photoPut('w_champagne',1.94,1.162,7.1,.3,1);photoPut('w_bordeaux',2.07,1.162,7.13,3.0,1);
  hitBox('Bar lights',0,2.16,8.245,6.41,2.02,.54,'barlamps');
}
