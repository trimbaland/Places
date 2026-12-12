/* Offline R&D only. No rendering, timers, network, engine state or side effects.
 * Caller supplies monotonically increasing ACTIVE visit seconds, weather, sun
 * elevation, and an explicit allow(id) gate for local date/hour/route/prefs.
 * Never call an event adapter from this module; consume transition records.
 */
function rdLifeDirector(place,seed=1,{allowDraft=false,minGap=55,maxGap=105}={}){
 if(!place||!Array.isArray(place.events)||!Number.isFinite(minGap)||!Number.isFinite(maxGap)||minGap<0||maxGap<minGap)throw Error('invalid director options');
 let s=Number(seed)>>>0||1;
 function rng(){s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296;}
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 const between=(lo,hi)=>lo+(hi-lo)*rng();
 let active=null,next=null,last=null,revision=null;
 const cooldown=new Map();
 function eligible(e,c){
  if(place.draft&&!allowDraft||c.enabled!==true||typeof c.allow!=='function'||!c.allow(e.id))return false;
  if(!Number.isFinite(c.el)||c.el<e.elevation[0]||c.el>e.elevation[1])return false;
  const w=c.weather;
  return e.weather==='any'||e.weather==='clear_or_partly'&&['clear','partly'].includes(w)||e.weather==='rain_or_partly'&&['rain','partly'].includes(w)||e.weather==='rain_or_wet'&&(w==='rain'||c.wet>.15)||e.weather==='snow_or_partly'&&['snow','partly'].includes(w);
 }
 function reset(now,rev){
  if(!Number.isFinite(now))throw Error('active time required');
  const cancel=active?active.event.id:null;
  // Preserve already-earned cooldowns across seeks in a visit; a new
  // director instance on place swap discards the old visit entirely.
  if(active)cooldown.set(active.event.id,now+active.event.cooldown);
  active=null;last=now;revision=rev;next=now+between(35,75);
  return {type:cancel?'cancel':'reset',id:cancel,reason:'seek/swap/pause',amplitude:0};
 }
 function step(now,c){
  if(!Number.isFinite(now)||!c)throw Error('invalid context');
  if(last===null||now<last||now-last>5||revision!==c.revision)return reset(now,c.revision);
  last=now;
  if(active){
   const e=active.event,t=now-active.start;
   if(t>=e.duration||!eligible(e,c)){
    const type=t>=e.duration?'end':'cancel';active=null;cooldown.set(e.id,now+e.cooldown);
    next=now+between(minGap,maxGap);
    return {type,id:e.id,reason:type==='cancel'?'conditions changed':'complete',amplitude:0};
   }
   const p=t/e.duration;
   return {type:'update',id:e.id,phase:p,amplitude:smooth(p/.18)*smooth((1-p)/.24)};
  }
  if(now<next)return {type:'idle',amplitude:0};
  const pool=place.events.filter(e=>eligible(e,c)&&now>=(cooldown.get(e.id)??-Infinity)&&e.weight>0);
  if(!pool.length){next=now+between(15,30);return {type:'idle',amplitude:0};}
  let pick=rng()*pool.reduce((n,e)=>n+e.weight,0),event=pool[pool.length-1];
  for(const e of pool){pick-=e.weight;if(pick<0){event=e;break;}}
  active={event,start:now};
  return {type:'start',id:event.id,duration:event.duration,phase:0,amplitude:0};
 }
 return {step,reset};
}
if(typeof module!=='undefined')module.exports={rdLifeDirector};
