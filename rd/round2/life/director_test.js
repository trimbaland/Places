// node rd/round2/life/director_test.js
const assert=require('node:assert/strict'),{rdLifeDirector}=require('./director.js'),cat=require('./event_catalog.json');
assert.equal(cat.places.length,17);assert.equal(new Set(cat.places.flatMap(p=>p.events.map(e=>e.id))).size,34);
const ctx={enabled:true,allow:()=>true,el:5,weather:'partly',revision:0};
function simulate(place,seed){
 const d=rdLifeDirector(place,seed),out=[],ends=new Map();let current=null,prevEnd=-Infinity;
 for(let t=0;t<=1200;t++){
  const v=d.step(t,ctx);assert.ok(v.amplitude>=0&&v.amplitude<=1);
  if(v.type==='start'){
   assert.equal(current,null);assert.ok(t-prevEnd>=55);assert.ok(t>=(ends.get(v.id)||0));current=v.id;out.push([t,v.id]);
  }else if(v.type==='end'||v.type==='cancel'){
   assert.equal(v.id,current);current=null;prevEnd=t;ends.set(v.id,t+place.events.find(e=>e.id===v.id).cooldown);
  }else if(v.type==='update')assert.equal(v.id,current);
 }
 return out;
}
let starts=0;
for(const p of cat.places)for(let s=1;s<=24;s++){
 const a=simulate(p,s);assert.deepEqual(a,simulate(p,s));if(p.draft)assert.equal(a.length,0);starts+=a.length;
}
const p=cat.places.find(x=>x.place==='santorini'),d=rdLifeDirector(p,42);let started=false;
for(let t=0;t<100;t++){const v=d.step(t,ctx);if(v.type==='start'){started=true;const cancel=d.step(t+1,{...ctx,revision:1});assert.equal(cancel.type,'cancel');assert.equal(cancel.id,v.id);assert.equal(d.step(t+2,{...ctx,revision:1}).type,'idle');break;}}
assert.ok(started);
const blocked=rdLifeDirector(p,42);for(let t=0;t<500;t++)assert.ok(!['start','update'].includes(blocked.step(t,{...ctx,allow:()=>false}).type));
const jumped=rdLifeDirector(p,42);jumped.step(0,ctx);assert.equal(jumped.step(10000,ctx).type,'reset');assert.equal(jumped.step(10001,ctx).type,'idle');
console.log('PASS',cat.places.length,'places;',24*17,'seeded visits, each repeated;',starts,'eligible starts; deterministic, no overlap, cooldown/gap, drafts blocked, seek reset, local allow gate');
