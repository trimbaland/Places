// A local display material on the engine sky. Keep the engine's atmospheric
// detail, lunar phase and star catalogue while rolling off the broad aureole.
// swRestoreRenderer restores the previous material when leaving the ship.
function auSky() {
  skyMesh.material=new THREE.ShaderMaterial({
    name:'auAfterglow',uniforms:SHU,side:THREE.BackSide,depthWrite:false,
    extensions:{derivatives:true},vertexShader:skyMat.vertexShader,
    fragmentShader:'uniform float uTime;\n'+GLSL_NOISE+GLSL_SKY+GLSL_DITHER+`
    varying vec3 vDir;
    void main(){
      vec3 v=normalize(vDir);
      vec3 c=skyFull(v,true);
      float f=uSetF*(1.-uCloudDark);
      float height=smoothstep(0.,.62,v.y);
      float r=length(v-uSunDir);
      float glow=exp(-4.2*r);
      float bright=max(max(c.x,c.y),c.z);
      float disc=smoothstep(3.,9.,bright);
      vec3 roll=c/(1.+.71*bright);
      roll*=mix(vec3(.96,.63,.43),vec3(.52,.73,1.17),height);
      roll+=vec3(.32,.081,.015)*glow*uDayF;
      c=mix(c,roll,f*(1.-disc));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      gl_FragColor.rgb=ditherOut(gl_FragColor.rgb);
    }`
  });
}

// The passage of time, acoustics, deck plan and integration with the phone and hands-only XR menus.
function auLight(el,sd,dt) {
  const U=SHU,M=AU.m,u=AU.sea;
  const day=sstep(0,16,el),sun=sstep(-1.2,1.2,el),dusk=sstep(14,2,el)*sstep(-10,-1,el);
  const night=sstep(-4,-12,el), storm=ENV.dark,light=sstep(9,-1,el),dim=ENV.tdn||0;
  const inside=camera.position.z>.1 && Math.abs(camera.position.x)<6;
  const adj=inside?1:0;
  AU.inside=AU.inside===undefined||QA_STATE.freeze?adj:lerp(AU.inside,adj,Math.min(1,dt*2));
  U.uSunR.value=.013;U.uSunGl.value=.23*dusk;
  U.uSunCol.value.multiplyScalar(1-.65*dusk);U.uCloudSun.value.multiplyScalar(1-.58*dusk);
  U.uCloudStreak.value=.94;U.uCloud.value=clamp(ENV.cloud+.205*dusk,0,1);
  U.uGrOn.value=1;U.uGrLift.value.set(.007,.005,.012);U.uGrGain.value.set(1.03,1,.97);
  U.uGrGam.value.set(1,1,1);U.uGrSat.value=1.13;U.uGrCon.value=1.045;
  if(U.uGradeN)U.uGradeN.value=0;
  renderer.toneMappingExposure=(.79+.12*dusk+.71*night+.11*storm)*(1+.19*AU.inside)*lerp(1,ENV.adapt,.23);
  hemi.intensity=(.83+.13*day-.31*night)*(1-.31*storm);
  hemi.groundColor.multiplyScalar(1-.28*night);
  U.uAmbCol.value.copy(hemi.color).multiplyScalar(hemi.intensity*.87);
  if(el>-2.5)sunLight.intensity=(1.86+.5*day)*sstep(-1.4,3.5,el)*(1-.76*storm);
  // Fixed light list: leave meshes, shading programs and light counts intact when switching.
  const deck=ENV.sw.string?light*(1-.23*dim):0;
  const main=ENV.sw.lanterns?(.22+.78*light)*(1-.61*dim):0;
  const bar=ENV.sw.barlamps?(.34+.66*light)*(1-.40*dim):0;
  U.uLightOn.value.set(deck*.44,main*.37,.03,bar*.46);
  HALO_GRP.value.set(deck*.62,main*.30,night*.49,bar*.42);
  for(const p of PLIGHTS) p.L.intensity=p.mult*(p.grp===0?deck:p.grp===1?main:bar);
  M.deck.emissiveIntensity=deck*1.37;M.port.emissiveIntensity=main*1.37;
  M.ceiling.emissiveIntensity=main*.92;M.bar.emissiveIntensity=bar*1.07;
  M.far.emissiveIntensity=light*1.95;
  if(!u)return;
  const blue=sstep(-12,-3,el)*(1-day);
  u.uBody.value.setRGB(.002+.012*day,.006+.052*day+.012*blue,.015+.089*day+.029*blue);
  u.uEdge.value.setRGB(.012+.183*day+.087*blue,.023+.294*day+.116*blue,.052+.395*day+.163*blue);
  u.uLight.value.setRGB(.79*dusk+.16*day,.25*dusk+.19*day,.099*dusk+.20*day);
  u.uSun.value.setRGB(sun*(1.89+.4*day)+.14*night,sun*(.71+1.2*day)+.2*night,sun*(.12+1.75*day)+.34*night);
  u.uFoam.value.setRGB(.019+.64*day+.23*blue,.046+.70*day+.26*blue,.064+.72*day+.29*blue);
  u.uNight.value=night;u.uStorm.value=storm;
  u.uSun.value.multiplyScalar(1-.98*storm);u.uLight.value.multiplyScalar(1-.82*storm);
}
function auSound(c,loop){
  const noise=(buf,type,hz,q,position)=>{
    const f=c.createBiquadFilter(),g=c.createGain();
    f.type=type;f.frequency.value=hz;f.Q.value=q;g.gain.value=0;
    loop(buf).connect(f);f.connect(g);
    if(position){const p=sndPanner(...position);g.connect(p);p.connect(SND.amb);}
    else g.connect(SND.amb);
    return g.gain;
  };
  AU.audio={ c, engine:noise(SND.pink,'bandpass',76,3.2),
    wash:noise(SND.pink,'lowpass',940,.56,[0,-3,-14,10]),
    spray:noise(SND.noise,'bandpass',2200,.66,[2,-1,-12,6]),
    hull:noise(SND.pink,'bandpass',155,4,[0,-2,4,3]), next:c.currentTime+31 };
}
function auSoundUpdate(t){
  const a=AU.audio;if(!a)return;
  const inside=AU.inside||0, open=1-.72*inside;
  const swell=.8+.14*Math.sin(t*.83)+.089*Math.cos(t*1.76);
  a.engine.setTargetAtTime(.18+.08*inside+.018*Math.sin(t*5.7),t,.13);
  a.hull.setTargetAtTime(.066+.025*Math.sin(t*3.7),t,.19);
  a.wash.setTargetAtTime(.27*swell*open,t,.32);
  a.spray.setTargetAtTime(.041*swell*open*(1+ENV.dark),t,.23);
}
function auStrike(t,bell){
  const c=AU.audio.c,p=bell?sndPanner(4.96,1.53,-.66,3.5):sndPanner(-2,1,-22,9);
  p.connect(SND.amb);
  const tones=bell?[[639,.094,2.47],[961,.061,1.82],[1417,.036,.90],[1969,.024,.58]]:[[115,.040,4],[146,.030,3.8],[230,.015,3.9]];
  for(const [freq,vol,d] of tones){
    const o=c.createOscillator(),g=c.createGain();o.frequency.value=freq;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(bell?.004:.38));
    if(!bell)g.gain.setValueAtTime(vol,t+1.36);
    g.gain.exponentialRampToValueAtTime(.00002,t+d);
    o.connect(g);g.connect(p);o.start(t);o.stop(t+d+.01);
  }
}
function auTick(t) {
  const a=AU.audio;
  if(a && t>a.next){auStrike(t+.04,false);a.next=t+110+Math.random()*67;}
}
function auAction(act) {
  if(act==='auNote'){toast('“Meet me on the boat deck just before the sun goes down.”  — H.');return true;}
  if(act!=='auBell')return false;
  if(!SND.on||!AU.audio){toast('Switch on sound to hear the ship’s bell.');return true;}
  const t=AU.audio.c.currentTime;
  if(!AU.audio.last||t-AU.audio.last>.43){auStrike(t+.012,true);AU.audio.last=t;}
  return true;
}
function auSpots(){
  return [
    {id:'au-deck',name:'The boat deck',cap:'An eastbound crossing in September 1936. The sun is setting astern.',p:[1.93,-1.17],look:[2.58,1.07,-8.91]},
    {id:'au-chair',name:'The deckchair',cap:'A blanket, a note and a drink. Watch the last of the sunlight on the Atlantic.',p:[2.794,-4.168],y:1.202,look:[4.10,-.18,-14],seat:true,walk:[1.85,-4.10],cut:true},
    {id:'au-wake',name:'The wake',cap:'Look down over the rail to see the two propeller trails opening out.',p:[-.72,-9.88],look:[.27,-3.5,-24.2],cut:true},
    {id:'au-ship',name:'Looking forward',cap:'The funnels, the lifeboats and the lit windows of the Meridian Room.',p:[-4.18,-8.54],look:[.73,4.63,1.22],cut:true},
    {id:'au-bar',name:'The Meridian Room',cap:'Follow the compass rose to the sunburst bar. Tap the lights to lower them.',p:[0,.14],look:[0,1.54,6.7],cut:true},
    {id:'au-club',name:'The velvet chair',cap:'Watch the sky through the lounge windows with the sound of the sea softened by the panelling.',p:[-2.582,5.055],y:1.251,look:[-3.56,1.22,-1.25],seat:true,walk:[-1.47,4.83],cut:true},
    {id:'au-doors',name:'From the bar',cap:'Beyond the chandelier, the last light of the day falls through the open doors.',p:[0,5.53],look:[0,1.53,-1.47],cut:true},
    {id:'au-port',name:'The covered promenade',cap:'A sheltered walk past the salon windows to the open stern.',p:[6.96,7.79],look:[6.62,1.393,-3.12],cut:true}
  ];
}
function auWalk(x,z) {
  const a=Math.abs(x);
  if(a>8.08 || z>8.52 || Math.hypot(a/8.07,Math.min(z-AU.railZ,0)/8.24)>1)return false;
  if(z<-.52)return true;
  if(a>6.49)return true;
  if(z<=.55)return a<.88;
  return a<5.30 && z<8.16;
}
function auPlan(){
  const [cv,g]=kitCv((PLAN.x1-PLAN.x0)*PLAN.ppm,(PLAN.z1-PLAN.z0)*PLAN.ppm);
  g.fillStyle='#2c5865';g.fillRect(0,0,cv.width,cv.height);
  g.scale(PLAN.ppm,PLAN.ppm);g.translate(-PLAN.x0,-PLAN.z0);
  g.beginPath();for(const [x,z] of auRim())g.lineTo(x,z);g.closePath();
  g.fillStyle='#dbba88';g.fill();
  g.fillStyle='#815443';g.fillRect(-6,0,12,9);g.fillStyle='#efe1be';g.fillRect(-5.72,.31,11.44,8.4);g.fillRect(-1.15,0,2.3,.38);
  g.fillStyle='#9bb6ab';g.fillRect(-5.06,.36,10.12,6.66);
  g.fillStyle='#875c43';
  for(const r of COLL.rect){g.save();g.translate(r.x,r.z);g.rotate(-r.rot);g.fillRect(-r.hw,-r.hd,2*r.hw,2*r.hd);g.restore();}
  for(const r of COLL.circ){g.beginPath();g.arc(r.x,r.z,r.r,0,TAU);g.fill();}
  PLAN.img=cv;return cv;
}
function auStart(){
  camera.far=24000;camera.updateProjectionMatrix();
  setMode('walk');const s=auSpots()[0];WALK.x=s.p[0];WALK.z=s.p[1];WALK.y=1.60;
  [WALK.yaw,WALK.pitch]=yawPitchOf(poseOf(s).q);WALK.seat=null;TOUR.i=0;
  ENV.sunset=null;ENV.hour=SUNSET_H-23/60;ENV.rate=0;
  if(typeof uiTime==='function')uiTime();
}
defineLoc({
  id: 'aurora', name: 'SS Aurora, North Atlantic', short: 'An Art Deco liner crossing at sunset', brand: 'SS Aurora', title: 'SS Aurora · The Atlantic crossing',
  blurb: 'September 1936, eastbound from New York. Settle into a striped deckchair above the wake, ring the brass bell and step through the open doors for an evening under the glass chandelier in the Meridian Room.',
  lat:46,lon:-30,tz:-2,bearing:270,doy:261,startHour:17.8,morningHour:8.4,weather:'clear',exposure:1,starK:2.24,
  autoAO:{str:.33,r:.22},
  rooms:{boxes:[{a:[-6,0,0],b:[6,3.58,8.8],ref:[0,1.3,3.81]}],
    windows:[{room:0,o:[-5.36,.67,0],u:[10.72,0,0],v:[0,2.15,0]},
      {room:0,o:[-5.97,.69,.53],u:[0,0,8.12],v:[0,2.11,0]},
      {room:0,o:[5.97,.69,.53],u:[0,0,8.12],v:[0,2.11,0]}],
    gamma:.68,lo:.42,hi:1.42,ao:.43,aoR:.29,aoMin:.48},
  site:{x0:-9,z0:-11,x1:9,z1:10},nav:{x0:-9,z0:-11,res:.10,nx:180,nz:210,R:.25},plan:{x0:-10,z0:-12,x1:10,z1:11},
  spotIds: ['au-deck','au-chair','au-wake','au-ship','au-bar','au-club','au-doors','au-port'],
  turnDown:{el0:-6,el1:-10,msg:'The chandelier dims for the night crossing.'},
  surfaceY:()=>0,walkable:auWalk,
  stages:[
    ['Polishing the walnut',6,auPhotos],
    ['Charting the crossing',5,()=>{genWaterNormal();genWoodFine();genStucco();genFabric();genFoliage();genBark();genLabels();makeMaterials();auMaterials();}],
    ['Laying the teak deck',8,()=>{auHull();auPromenade();}],
    ['Lighting the Meridian Room',10,auSalon],
    ['Making way across the Atlantic',4,()=>{auSky();auOcean();auPacket();}]
  ],
  start:auStart,update:auPassage,spots:auSpots,tourDwell:21,
  seats:()=>[{id:'main',label:'The deckchair',spot:'au-chair'},{id:'velvet',label:'The velvet chair',spot:'au-club'}],
  walkHint:'Drag to look, tap the floor to walk. Tap the bell by the salon windows or the note on your table.',
  groupNames:{string:'Deck lamps',lanterns:'Salon lights',barlamps:'Bar lights'},
  sunsetLede:'The sun sinks behind the wake. The deck lamps come on, then the chandelier dims for the night crossing.',
  music:'none',ambience:'aurora',quiet:true,soundInit:auSound,soundUpdate:auSoundUpdate,soundTick:auTick,action:auAction,
  plights:[['auPendant',7.7,1,.82,0xffc68b],['auBackL',4.8,3,.50,0xffa357],['auBackR',4.8,3,.50,0xffa357],
    ['auPort',3.42,0,.21,0xffba68],['auStarboard',3.42,0,.21,0xffba68]],
  envPost:auLight,qaKeys:[['port',[6.96,7.79]],['stern',[-.72,-9.88]],['doors',[0,0]],['bar',[0,5.10]],['club',[-1.47,4.83]]],
  qaWalk:[0,-2.65],rainCover:()=>[-8.4,-1.02,8.4,9.58,3.62],planImage:auPlan,recenterYaw:0,shadowR:15,lightsEl:6,
  timeChips:[['now','As it is'],['afternoon','Afternoon'],['golden','Sunset'],['dusk','Blue hour'],['night','Night']],
  get timeMap(){return {afternoon:14.2,golden:SUNSET_H-23/60,dusk:SUNSET_H+.41,night:22.15};},
  xrTimes:()=>[['Afternoon',14.2],['Sunset',SUNSET_H-23/60],['Blue hour',SUNSET_H+.41],['Night',22.15]],
  get duskRange(){return [SUNSET_H-.61,SUNSET_H+.75];},duskLabel:'Sunset at sea'
});
