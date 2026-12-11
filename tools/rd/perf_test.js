// node tools/rd/perf_test.js — deterministic mock, not a browser test.
const fs=require('node:fs'),assert=require('node:assert/strict'),src=fs.readFileSync('src/18_rd_perf.js','utf8');
function fixture(xr,search='?rdperf=1'){
 let t=0,active=null;
 const element=()=>({style:{},append(){},after(){},closest(){return this},select(){}});
 const document={hidden:false,body:element(),getElementById:element,createElement:element,addEventListener(){}};
 const E={TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2};
 const gl={isContextLost:()=>false,getExtension:()=>E,getParameter:()=>false,getQuery:()=>active,createQuery:()=>({}),beginQuery:(_,q)=>{active=q},endQuery:()=>{active=null},getQueryParameter:(_,k)=>k===3?true:2000000,deleteQuery(){},QUERY_RESULT_AVAILABLE:3,QUERY_RESULT:4,CURRENT_QUERY:5};
 const info={autoReset:true,programs:[{id:1}],memory:{textures:10},render:{calls:0,triangles:0},reset(){this.render.calls=this.render.triangles=0}};
 const renderer={domElement:{width:412,height:860},capabilities:{isWebGL2:true},info,shadowMap:{render(){},needsUpdate:false},getContext:()=>gl};
 const layer={fixedFoveation:.25}, XR={on:xr,loading:null,session:xr?{frameRate:72,renderState:{baseLayer:layer}}:null,cur:{id:'seat'}};
 const beam={mesh:{visible:true},pts:{visible:true}},sea={u:{uLandK:{value:1}}},ENV={hour:15,rate:1,sunset:{},sunMode:'test'},LOC={id:'santorini'},SHU={uPom:{value:1}},ROOMS={beams:[beam]},XUI={dirty:false,tab:'settings',btns:[],t:1,lastPress:0};
 const window={modeUpdate(){},resTick(){},xrFoveate(){},seaReflStep(){sea.u.uLandK.value=1},placeSwap(){LOC.id='capri'},xrEnd(){XR.on=false},xuiLayout(){XUI.btns=[]},xuiPress(){},xuiDraw(){}};
 window.step=()=>{window.modeUpdate();window.resTick();window.xrFoveate();window.seaReflStep(sea);renderer.shadowMap.render();info.render.calls+=12;info.render.triangles+=420;};
 const vec={clone(){return this},toArray(){return [0,1.6,0]}};
 const args={window,document,location:{search},URLSearchParams:class{constructor(s){this.s=s}has(k){return this.s.includes(k)}get(k){const m=this.s.match(new RegExp('[?&]'+k+'=([^&]*)'));return m?m[1]:null}},performance:{now:()=>t},navigator:{},renderer,XR,VR:{active:false},LOC,SHU,ROOMS,ENV,XUI,QUALITY:{level:'high'},camera:{position:vec,quaternion:vec},STAGE_TIMES:[['load',100]],seaReflOn:()=>true,xrSetFov:v=>layer.fixedFoveation=v,closeSheets(){}};
 const api=new Function(...Object.keys(args),src+'\nrdPerfInstall();return window.__rdPerf;')(...Object.values(args));
 return {api,info,renderer,window,ENV,SHU,beam,sea,layer,tick(n=1){for(let i=0;i<n;i++){t+=10;window.step(.01)}}};
}
assert.equal(fixture(false,'?rdperf=0').api,undefined);   // v69: installed unless ?rdperf=0
for(const xr of [false,true]){
 const f=fixture(xr),{api,ENV,SHU,beam,sea,layer,info}=f;
 assert.ok(api.start({testMs:60}));assert.equal(ENV.rate,0);f.tick(100);
 assert.equal(api.run,null);assert.match(api.report,/Complete/);assert.equal(api.last.rows.length,xr?8:5);
 assert.ok(api.last.rows.every(r=>r.dt.length>0));assert.ok(api.last.rows.some(r=>r.gpu.includes(2)));
 assert.ok(api.report.split('\n').length<=25);assert.equal(SHU.uPom.value,1);assert.equal(beam.mesh.visible,true);assert.equal(beam.pts.visible,true);assert.equal(sea.u.uLandK.value,1);assert.equal(ENV.rate,1);assert.equal(info.autoReset,true);assert.equal(layer.fixedFoveation,.25);
 assert.ok(api.start({testMs:60}));f.tick(17);api.cancel();assert.equal(ENV.rate,1);assert.equal(SHU.uPom.value,1);
 assert.ok(api.start({testMs:60}));f.tick(7);info.programs.push({id:2});f.tick();assert.match(api.report,/new shader program/);assert.equal(ENV.rate,1);
 assert.ok(api.start({testMs:60}));f.tick(7);f.window.placeSwap();assert.match(api.report,/place switch/);
}
console.log('PASS: opt-in, phone/XR stage sequence, async GPU sample mock, restoration, cancel, compile detection, swap, compact report.');
