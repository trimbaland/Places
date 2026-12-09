/* R4 batches 1–2: deterministic mono procedural audio. No samples/network, no engine hooks.
   Caller supplies an unlocked AudioContext and destination (e.g. existing panner).
   Seed, variant, gain, when, duration are optional. One buffer source + gain. */
const RD_SOUND_VARIANTS=Object.freeze({
 bell:['single','peal'],surf:['gentle','breaking'],rain:['roof','glass','leaves','canvas'],
 fire:['embers','hearth'],footsteps:['gravel','stone','wood'],car:['slow','fast'],
 moped:['slow','fast'],jet:['overhead'],bird:['swift','herring-gull','blackbird','robin','rook','tawny-owl','tengmalms-owl'],
 insect:['mediterranean-cicada','field-cricket'],wind:['pine','palm'],crowd:['distant'],tableware:['glass','cutlery']
});
function rdSoundRng(seed){let x=(Number(seed)>>>0)||1;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};}
// Batch 2: species-inspired call shapes and moving sound events. Frequencies are
// synthesis starting points, not measured spectrogram fits or species authentication.
function rdSoundWildlife(kind,v,d,sr,a,rng){
 const pi=Math.PI,n=a.length,rand=(lo,hi)=>lo+(hi-lo)*rng();
 const note=(start,len,f0,f1,amp,rough=0,harm=.06,bend=0)=>{
  const begin=Math.max(0,Math.round(start*sr)),end=Math.min(n,begin+Math.round(len*sr));let ph=rng()*2*pi,lp=0;
  for(let i=begin;i<end;i++){const u=(i-begin)/(len*sr),t=(i-begin)/sr;
   const freq=f0+(f1-f0)*u+bend*Math.sin(pi*u)+rough*f0*.018*Math.sin(2*pi*73*t);
   ph+=2*pi*freq/sr;const noise=2*rng()-1;lp+=.32*(noise-lp);
   const e=Math.sin(pi*Math.min(1,u))**.72;
   a[i]+=amp*e*((1-rough*.35)*(Math.sin(ph)+harm*Math.sin(2*ph)+harm*.28*Math.sin(3*ph))+rough*.46*(noise-lp));
  }
 };
 if(kind==='bird'){
  if(v==='swift')for(let t=.45;t<d-.45;t+=rand(.65,1.2))note(t,rand(.27,.48),rand(3200,4100),rand(4400,5300),rand(.5,.9),.65,.025,350);
  if(v==='herring-gull')for(let t=.35;t<d-1;t+=rand(2.5,3.3)){for(let j=0;j<5;j++)note(t+j*.29,.22,rand(720,950),rand(1000,1400),.7-j*.07,.35,.52,270);}
  if(v==='blackbird'||v==='robin'){
   const robin=v==='robin';for(let t=.35;t<d-.45;t+=robin?rand(1.5,2.3):rand(2.2,3.1)){
    let q=t;for(let k=0;k<(robin?8:5);k++){const f=rand(robin?2200:1200,robin?4300:2600),len=rand(.085,robin?.16:.28);note(q,len,f,f*rand(.72,1.35),rand(.35,.8),robin?.07:.025,.07,rand(-270,380));q+=len+rand(.025,.07);}
   }
  }
  if(v==='rook')for(let t=.4;t<d-.4;t+=rand(.75,1.45))note(t,rand(.22,.39),rand(290,430),rand(190,280),.8,.8,.9,100);
  if(v==='tawny-owl')for(let t=.25;t<d-1;t+=rand(3.6,4.5)){
   const f=rand(410,510);note(t,.55,f,f*.92,.85,.025,.08,20);note(t+1.15,.19,f*1.04,f,.42,.02,.08);note(t+1.38,.70,f*.96,f*.86,.70,.025,.08,36);
  }
  if(v==='tengmalms-owl')for(let t=.3;t<d-.5;t+=rand(3.0,3.7)){const f=rand(690,860),count=8+Math.floor(rng()*5);for(let j=0;j<count;j++)note(t+j*.165,.105,f*rand(.985,1.015),f*.96,.20+.65*j/count,.015,.045);}
 }else if(kind==='insect'){
  const cricket=v==='field-cricket',rate=cricket?rand(2.8,3.5):rand(5.1,6.0),freq=cricket?rand(4800,5100):rand(3900,4600);
  let p=0,lp=0;for(let i=0;i<n;i++){const t=i/sr,w=2*rng()-1;lp+=.48*(w-lp);p+=2*pi*freq/sr;
   const u=(t*rate)%1;
   const env=cricket?(u<.58?Math.sin(pi*(u/.58))**.5*(.10+.90*Math.max(0,Math.sin(2*pi*u*7))**2):0):(u<.55?Math.sin(pi*u/.55)**.5*(.55+.45*Math.sin(2*pi*780*t)**2):0);
   a[i]=env*(cricket?(.87*Math.sin(p)+.07*Math.sin(2*p)):(.45*Math.sin(p)+.65*(w-lp)))*(.8+.2*Math.sin(2*pi*.25*t));
  }
 }else if(kind==='moped'||kind==='jet'){
  let p=0,lo=0,mid=0;const jet=kind==='jet',speed=jet?100:(v==='slow'?8:15),closest=jet?160:3.8;
  for(let i=0;i<n;i++){const t=i/sr,w=2*rng()-1;lo+=.038*(w-lo);mid+=.27*(w-mid);
   const x=(t-d*.48)*speed,R=Math.hypot(x,closest),doppler=343/(343+speed*x/R),g=(closest/R)**(jet?1.4:2);
   const f=(jet?125:75+35*Math.sin(pi*t/d))*doppler;p+=2*pi*f/sr;
   a[i]=g*(jet?.09*Math.sin(p)+.76*lo+.18*mid:(.4*Math.sin(p)+.28*Math.sin(2*p)+.18*Math.sin(3*p)+.14*Math.sin(5*p))*(.75+.25*Math.sin(2*pi*27*t))+.23*mid);
  }
 }else if(kind==='wind'){
  let lo=0,mi=0,hi=0;const palm=v==='palm',phase=rng()*2*pi;
  for(let i=0;i<n;i++){const t=i/sr,w=2*rng()-1;lo+=.017*(w-lo);mi+=.12*(w-mi);hi+=.65*(w-hi);
   const gust=.18+.82*(.5+.5*Math.sin(2*pi*.19*t+phase+.65*Math.sin(t*.6)))**2;
   const flutter=palm?.55+.45*Math.sin(2*pi*(8*t+.16*Math.sin(t*2)))**2:1;
   a[i]=gust*(.55*lo+.30*mi+(palm?.63:.37)*(hi-mi)*flutter);
  }
 }else if(kind==='tableware'){
  for(let t=.3;t<d-.2;t+=rand(.4,1.4)){const f=v==='glass'?rand(1600,2300):rand(2500,4300);note(t,v==='glass'?.25:.085,f,f,.75,.04,.10);note(t+.002,.09,f*1.41,f*1.41,.25,.08,.06);}
 }else if(kind==='crowd'){
  // Nonspeech babble: broad vowel-like resonance plus murmurs; no words or voices copied.
  let phases=[0,0,0,0,0,0],lps=[0,0,0,0,0,0],fs=phases.map(()=>rand(100,210)),offset=phases.map(()=>rand(0,6));
  for(let i=0;i<n;i++){const t=i/sr;let sum=0;for(let j=0;j<6;j++){
   const f=fs[j]*(1+.08*Math.sin(2*pi*.72*t+offset[j]));phases[j]+=2*pi*f/sr;const p=phases[j];const e=(.5+.5*Math.sin(2*pi*(1.4+j*.17)*t+offset[j]))**2;
   const w=2*rng()-1;lps[j]+=.09*(w-lps[j]);sum+=e*(.18*Math.sin(2*p)+.20*Math.sin(3*p)+.14*Math.sin(5*p)+.10*Math.sin(7*p)+.3*lps[j]);
  }a[i]=sum/6;}
 }
}

function rdSoundPCM(kind,opts={}){
 const variants=RD_SOUND_VARIANTS[kind];if(!variants)throw Error('Unknown recipe '+kind);
 const v=opts.variant||variants[0];if(!variants.includes(v))throw Error('Unknown variant '+v);
 const defaults={bell:v==='peal'?10:6,surf:8,rain:8,fire:8,footsteps:4,car:8,moped:8,jet:10,bird:6,insect:6,wind:8,crowd:8,tableware:5};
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
 if(['bird','insect','moped','jet','wind','crowd','tableware'].includes(kind))rdSoundWildlife(kind,v,d,sr,a,rng);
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
function rdMoped(ctx,out,opts){return rdSoundPlay(ctx,out,'moped',opts);}
function rdJet(ctx,out,opts){return rdSoundPlay(ctx,out,'jet',opts);}
function rdBird(ctx,out,opts){return rdSoundPlay(ctx,out,'bird',opts);}
function rdInsect(ctx,out,opts){return rdSoundPlay(ctx,out,'insect',opts);}
function rdWind(ctx,out,opts){return rdSoundPlay(ctx,out,'wind',opts);}
function rdCrowd(ctx,out,opts){return rdSoundPlay(ctx,out,'crowd',opts);}
function rdTableware(ctx,out,opts){return rdSoundPlay(ctx,out,'tableware',opts);}
if(typeof module!=='undefined')module.exports={RD_SOUND_VARIANTS,rdSoundPCM,rdSoundPlay,rdBell,rdSurf,rdRain,rdFire,rdFootsteps,rdCar,rdMoped,rdJet,rdBird,rdInsect,rdWind,rdCrowd,rdTableware};
