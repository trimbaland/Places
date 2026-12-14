// Test the unmodified v78 global functions, including the shipped R1 and lab
// wrappers. Times are controlled inputs, never device measurements.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const THREE=require('../../vendor/three.min.js');
const read=path=>fs.readFileSync(path,'utf8');
const source=['src/14_xr_headset_vr.js','src/15_xr_switch.js','src/18_lab_log.js','src/18_rd_perf.js','tools/rd/quest_pacing.js'].map(read).join('\n');
function trial(on,hz=72,sharp=false) {
  const saves=[],messages=[],w={THREE,URLSearchParams,performance,location:{search:''},navigator:{userAgent:'QA'},
    document:{getElementById:()=>null,addEventListener(){},createElement:()=>({style:{}}),body:{append(){}}},
    setTimeout:(fn,t)=>{if(t<4000)fn()},console:{warn:(...x)=>messages.push(String(x)),error:e=>messages.push(String(e))},
    renderer:{info:{render:{calls:130,triangles:360000}},xr:{getCamera(){}},shadowMap:{}},
    camera:new THREE.PerspectiveCamera(),ENV:{hour:17,tdn:0},SND:{},MODE:{cur:'walk'},LOC:{id:'riad'},
    LOCS:{newyork:{name:'NYC'}},PLACE_FILES:{newyork:'test'},SPOTS:[],WALK:{},surfaceY:()=>0,
    yawPitchOf:()=>[.3,0],poseOf:()=>({q:new THREE.Quaternion()}),
    XRRigidTransform:class {constructor(pos,rot){this.pos=pos;this.rot=rot}},
    steps:0,step(){w.steps++},xrLoadingShow(){w.X.loading={}},xrLoadingHide(){w.X.loading=null},
    testOn:on
  };
  w.window=w;vm.createContext(w);vm.runInContext(source+'\nwindow.X=XR;window.sw=SW;',w);
  const X=w.X,layer={fixedFoveation:sharp?0:.25};
  Object.assign(X,{on:true,session:{frameRate:hz,visibilityState:'visible',renderState:{baseLayer:layer}},
    fov:sharp?0:.25,fovMax:sharp?0:.5,depthBits:24,base:{getOffsetReferenceSpace:t=>t},
    gv(){if(!this.active)throw Error('Inactive XRFrame');return this.pose}});
  w.labSave=(col,id,o)=>saves.push({...o,id,col});
  w.swTeardown=()=>({wasOn:false});w.sndWanted=()=>false;w.xrBuildMarks=()=>{};
  w.swLoadPlace=async()=>{w.LOC={id:'newyork',start(){},seats:()=>[{spot:'ny-terrace'}]};
    w.ENV.hour=21;w.ENV.tdn=1;w.SPOTS=[{id:'ny-terrace',seat:true,p:[1,2],y:1.15}]};
  w.rdPerfInstall();w.labInstall();if(on)assert.equal(w.rdQuestInstall(),w.rdQuestInstall());
  let now=1000;X.last=now;
  const frame=(n=1,tracked=true)=>{
    const f={active:true,session:X.session,pose:tracked?{transform:{position:{x:0,y:1.2,z:0},orientation:{x:0,y:0,z:0,w:1}}}:null};
    now+=n*1000/hz;w.xrLoop(now,f);f.active=false;
    return (now-1000)/1000;
  };
  return {w,X,layer,frame,saves,messages};
}
function trace(on,hz,period) {
  const {X,w,frame,messages,layer}=trial(on,hz);
  let t=0,frames=0,first=null,late=0;
  while(t<19.99999){const miss=!!period && (++frames%period===0);if(!period)frames++;
    if(miss)late++;t=frame(miss?2:1);if(first===null&&X.fov>.25)first=+t.toFixed(3)}
  assert.equal(frames,w.steps);assert.equal(layer.fixedFoveation,X.fov);assert.deepEqual(messages,[]);
  return {hz,period,frames,fps:+(frames/t).toFixed(2),latePct:+(100*late/frames).toFixed(2),first,final:X.fov};
}
async function main(){
  const traces=[];
  const clocks=[];
  for (const on of [false,true]) {
    const {w,X,frame}=trial(on);
    for(let i=0;i<72;i++) {
      frame();
      w.xrLoop(1000+(i+1.5)*1000/72,undefined);
    }
    clocks.push({trial:on,steps:w.steps,last:+X.last.toFixed(3),ignoredPage:w.__rdQuest?.ignoredPage||0});
    assert.equal(w.steps,on?72:144);
    if(on){
      assert.equal(X.last.toFixed(3),'2000.000');
      const prev=X.frame;
      w.xrLoop(2400,{session:{}});
      assert.equal(w.steps,72);assert.equal(X.frame,prev);assert.equal(w.__rdQuest.ignoredSession,1);
      assert.equal(w.__rdQuest.ignoredPage,72);
    }
  }
  for(const hz of [72,90])for(const p of [0,24,8,4,1]){
    const original=trace(false,hz,p),trialRow=trace(true,hz,p);
    traces.push({...original,trialFirst:trialRow.first,trialFinal:trialRow.final});
    if(p===8) {assert.equal(original.first,null);assert.ok(trialRow.first>0&&trialRow.first<1.15)}
    if(p===0||p===24)assert.deepEqual(original,trialRow);
    if(p===1||p===4)assert.ok(trialRow.first<=original.first);
  }
  const a=trial(true);
  for(let i=0;i<145;i++)a.frame(i===6?6:1);
  assert.equal(a.X.fov,.25);
  for(let i=0;i<140;i++)a.frame(i%8?1:2);
  assert.equal(a.X.fov,.5);
  for(let i=0;i<1050;i++)a.frame();
  assert.equal(a.X.fov,0);
  for(const mode of ['sharp','perf','hidden','unsupported','rejected']){
    const {X,frame,layer,w}=trial(true,72,mode==='sharp');
    if(mode==='perf')w.__rdPerf.run={};
    if(mode==='hidden')X.session.visibilityState='hidden';
    if(mode==='unsupported')delete layer.fixedFoveation;
    if(mode==='rejected')Object.defineProperty(layer,'fixedFoveation',{get(){return .25},set(){}});
    for(let i=0;i<150;i++){const dt=(i%8?1:2)/72;w.xrFoveate(dt)}
    assert.equal(w.__rdQuest.requests,0);assert.equal(X.fov,mode==='sharp'?0:.25);
  }
  const original=trial(false);original.frame();
  assert.equal(await original.w.placeSwap('newyork'),false);
  assert.match(original.w.__qaError,/Inactive XRFrame/);
  const {w,X,frame,layer,saves,messages}=trial(true,72,true);
  for(let i=0;i<1600;i++)frame();
  assert.equal(saves.length,1);assert.equal(saves[0].place,'riad');
  assert.equal(await w.placeSwap('newyork'),true);assert.equal(w.__rdQuest.queued,1);
  assert.equal(saves.length,2);assert.equal(saves[1].id,saves[0].id);
  assert.deepEqual([...saves[1].hours],[17,17]);assert.equal(saves[1].td,0);
  assert.equal(X.fov,0);assert.equal(layer.fixedFoveation,0);
  assert.equal(X.pending.spot.id,'ny-terrace');frame(1,false);assert.ok(X.pending);
  frame();assert.equal(X.cur.id,'ny-terrace');assert.equal(X.pending,null);
  assert.ok(Math.abs(X.lift+.05)<1e-6);
  for(let i=0;i<1600;i++) frame();
  assert.equal(saves[2].place,'newyork');assert.equal(saves[2].latePct.mean,0);
  assert.deepEqual(messages,[]);
  const v=trial(true);v.frame();
  const load=v.w.swLoadPlace;
  v.w.swLoadPlace=async()=>{
    for(let i=0;i<25;i++)v.frame(4);
    assert.equal(v.X.st,null);
    await load();
  };
  // Even a UI module touching its stats after load cannot leak them across.
  v.w.xrLoadingHide=()=>{v.X.loading=null;v.X.st={ready:true,n:31,late:20,acc:.85}};
  assert.equal(await v.w.placeSwap('newyork'),true);
  assert.equal(v.X.st,null);
  v.frame();
  assert.equal(v.X.st.late,0);assert.equal(v.X.st.n,1);assert.equal(v.saves.length,0);
  console.log(JSON.stringify({synthetic:true,traces,clocks,strictSwap:{original:'inactive frame',trial:'ny-terrace'},logging:'pass'}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
