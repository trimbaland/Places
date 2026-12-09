/* R4 batch 1: deterministic mono procedural audio. No samples/network, no engine hooks.
   Caller supplies an unlocked AudioContext and destination (e.g. existing panner).
   Seed, variant, gain, when, duration are optional. One buffer source + gain. */
const RD_SOUND_VARIANTS=Object.freeze({
 bell:['single','peal'],surf:['gentle','breaking'],rain:['roof','glass','leaves','canvas'],
 fire:['embers','hearth'],footsteps:['gravel','stone','wood'],car:['slow','fast']
});
function rdSoundRng(seed){let x=(Number(seed)>>>0)||1;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};}
function rdSoundPCM(kind,opts={}){
 const variants=RD_SOUND_VARIANTS[kind];if(!variants)throw Error('Unknown recipe '+kind);
 const v=opts.variant||variants[0];if(!variants.includes(v))throw Error('Unknown variant '+v);
 const defaults={bell:v==='peal'?10:6,surf:8,rain:8,fire:8,footsteps:4,car:8};
 const sr=24000,d=Math.max(1,Math.min(12,Number(opts.duration)||defaults[kind])),n=Math.round(d*sr),a=new Float32Array(n);
 const rng=rdSoundRng(opts.seed??42),pi=Math.PI,clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
 const pulses=[],add=(t,g,dec,f=0)=>pulses.push({i:Math.round(t*sr),g,dec,f,phase:rng()*2*pi});
 let low=0,mid=0,fast=0,phase=0;
 const alpha=f=>1-Math.exp(-2*pi*f/sr);
 if(kind==='rain'||kind==='fire'||kind==='footsteps'){
  const rate=kind==='rain'?({roof:45,glass:26,leaves:75,canvas:38}[v]):kind==='fire'?(v==='hearth'?13:5):0;
  if(rate){let t=0;while(t<d){t+=-Math.log(Math.max(1e-9,rng()))/rate;add(t,.15+.85*rng(),kind==='fire'?.008+.025*rng():.005+.025*rng(),kind==='rain'?({roof:600,glass:1600,leaves:2800,canvas:450}[v])*(.7+.6*rng()):100+500*rng());}}
  if(kind==='footsteps')for(let t=.25;t<d-.2;t+=.48+.13*rng()){add(t,.6+.4*rng(),v==='stone'?.075:.10,v==='wood'?190:v==='stone'?110:65);if(v==='gravel')for(let j=0;j<18;j++)add(t+rng()*.18,.10+.45*rng(),.006+.018*rng(),400+1600*rng());}
 }
 if(kind==='bell'){
  const base=clamp(Number(opts.frequency)||440,100,900);
  const parts=[[.5,.50,3.1],[1,1,2.2],[1.1892,.40,1.75],[1.4983,.29,1.4],[2,.38,1.15],[2.63,.12,.58],[3.12,.10,.38]];
  for(let t=.04,k=0;t<d-1;t+=2.35,k++){
   const f=base*(v==='peal'?[1,.841,.749][k%3]:1)*(1+(rng()-.5)*.002);
   for(const [ratio,g,dec] of parts)add(t,g,dec,f*ratio);
   if(v!=='peal')break;
  }
 }
 const aa=alpha(160),ab=alpha(1100),ac=alpha(4200);
 for(let i=0;i<n;i++){
  const t=i/sr,w=2*rng()-1;low+=aa*(w-low);mid+=ab*(w-mid);fast+=ac*(w-fast);
  if(kind==='surf'){
   // Broad swell, high-frequency breaking crest, and decaying backwash.
   const p=(t/(v==='gentle'?4.7:3.8)+.14)%1,crest=Math.exp(-(((p-.38)/.13)**2)),back=p>.38?Math.exp(-(p-.38)*3.6):0;
   a[i]=low*(.4+.65*crest)+mid*(.15+.75*crest)+(fast-mid)*(.07+.44*back)*(v==='gentle'?.6:1);
  }else if(kind==='rain'){a[i]=({roof:.46,glass:.20,leaves:.32,canvas:.51}[v])*mid+({roof:.15,glass:.25,leaves:.50,canvas:.09}[v])*(fast-mid);}
  else if(kind==='fire'){a[i]=low*.25+mid*.09+(fast-mid)*.045;}
  else if(kind==='car'){
   const speed=v==='fast'?19:9,closest=4,x=(t-d/2)*speed,range=Math.hypot(x,closest),doppler=343/(343+speed*x/range);
   phase+=2*pi*(v==='fast'?88:57)*doppler/sr;const gain=closest/range;
   a[i]=gain*(.23*Math.sin(phase)+.11*Math.sin(2*phase)+.045*Math.sin(4*phase)+.42*mid+.18*(fast-mid))*gain;
  }
 }
 // Local transients: decaying partials, droplets, crackles and foot impacts.
 for(const p of pulses){const L=Math.min(n-p.i,Math.ceil(sr*p.dec*7));if(L<=0)continue;
  let lp=0;const at=alpha(kind==='rain'?p.f:1800);
  for(let j=0;j<L;j++){const t=j/sr,w=rng()*2-1;lp+=at*(w-lp);const env=Math.min(1,t/(kind==='bell'?.004:.002))*Math.exp(-t/p.dec);
   const wave=kind==='bell'?Math.sin(2*pi*p.f*t+p.phase):kind==='footsteps'&&p.dec>.05?.58*Math.sin(2*pi*p.f*t)+.42*lp:kind==='rain'?.45*Math.sin(2*pi*p.f*t)+.55*lp:.65*lp+.35*w;
   a[p.i+j]+=p.g*env*wave*(kind==='rain'?.45:kind==='fire'?.55:1);
  }
 }
 let peak=0;for(let i=0;i<n;i++){a[i]*=Math.min(1,i/(sr*.025),(n-1-i)/(sr*.18));peak=Math.max(peak,Math.abs(a[i]));}
 // Conservative normalized peak; actual spatial/mix loudness is a caller decision.
 const gain=.72/Math.max(peak,.05);for(let i=0;i<n;i++)a[i]*=gain;
 return {samples:a,sampleRate:sr,duration:n/sr,kind,variant:v,seed:opts.seed??42};
}
function rdSoundPlay(ctx,out,kind,opts={}){
 const pcm=opts.pcm||rdSoundPCM(kind,opts),b=ctx.createBuffer(1,pcm.samples.length,pcm.sampleRate);b.copyToChannel(pcm.samples,0);
 const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;
 g.gain.value=Math.max(0,Math.min(1,Number.isFinite(opts.gain)?opts.gain:.06));s.connect(g);g.connect(out);
 const live=typeof SND!=='undefined'&&SND.ctx===ctx&&SND.live;
 if(live)live.add(s);
 s.onended=()=>{if(live)live.delete(s);s.disconnect();g.disconnect();};
 s.start(Math.max(ctx.currentTime,Number(opts.when)||ctx.currentTime));
 return {source:s,gain:g,duration:pcm.duration,stop(){try{s.stop();}catch(e){}}};
}
function rdBell(ctx,out,opts){return rdSoundPlay(ctx,out,'bell',opts);}
function rdSurf(ctx,out,opts){return rdSoundPlay(ctx,out,'surf',opts);}
function rdRain(ctx,out,opts){return rdSoundPlay(ctx,out,'rain',opts);}
function rdFire(ctx,out,opts){return rdSoundPlay(ctx,out,'fire',opts);}
function rdFootsteps(ctx,out,opts){return rdSoundPlay(ctx,out,'footsteps',opts);}
function rdCar(ctx,out,opts){return rdSoundPlay(ctx,out,'car',opts);}
if(typeof module!=='undefined')module.exports={RD_SOUND_VARIANTS,rdSoundPCM,rdSoundPlay,rdBell,rdSurf,rdRain,rdFire,rdFootsteps,rdCar};
