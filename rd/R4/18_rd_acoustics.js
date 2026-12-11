/* R4 acoustic candidates: synthetic IRs, not measured rooms. */
const RD_ROOMS={bedroom:{size:[4,3.4,2.6],rt:.32,damp:.65},cave:{size:[5,4,3],rt:1.25,damp:.22},library:{size:[7.8,5,3.8],rt:.72,damp:.48},courtyard:{size:[8,6,5],rt:.48,damp:.3,open:true},bathroom:{size:[3,2.5,2.7],rt:1.05,damp:.15}};
function rdRoomPCM(name,sr=24000,seed=42){
 const p=RD_ROOMS[name];if(!p)throw Error('unknown room');if(!Number.isFinite(sr)||sr<8000||sr>96000)throw Error('sample rate');
 let x=(seed>>>0)||1;const rand=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};
 const n=Math.ceil(sr*(p.rt+.12)),a=new Float32Array(n),b=new Float32Array(n);
 // First-order image-source paths for a fixed illustrative source/listener pair.
 const src=p.size.map(v=>v*.32),ear=p.size.map(v=>v*.62),direct=Math.hypot(...src.map((v,i)=>v-ear[i]));
 for(let axis=0;axis<3;axis++)for(let side=0;side<2;side++){
 if(p.open&&axis===2&&side===1)continue;
 const image=src.slice();image[axis]=side?2*p.size[axis]-src[axis]:-src[axis];
 const dist=Math.hypot(...image.map((v,i)=>v-ear[i])),i=Math.max(1,Math.round((dist-direct)/343*sr));
 const g=.22*direct/dist*(1-p.damp*.5),pan=axis===0?(side?.8:.2):.5;
 if(i<n){a[i]+=g*Math.sqrt(1-pan);b[i]+=g*Math.sqrt(pan);}
 }
 let l=0,h=0;const start=Math.round(.025*sr),alpha=1-Math.exp(-2*Math.PI*(6500-5000*p.damp)/sr);
 for(let i=start;i<n;i++){const t=(i-start)/sr,env=Math.exp(-Math.log(1000)*t/p.rt)*Math.min(1,t/.015);l+=alpha*(rand()*2-1-l);h+=alpha*(rand()*2-1-h);a[i]+=l*env*.025;b[i]+=h*env*.025;}
 // Wet-only response, normalize total stereo energy to bounded value.
 let e=0;for(let i=0;i<n;i++)e+=a[i]**2+b[i]**2;const g=.55/Math.sqrt(Math.max(e,1e-12));for(let i=0;i<n;i++){a[i]*=g;b[i]*=g;}return {channels:[a,b],sampleRate:sr,rt:p.rt};
}
const RD_OCCLUSION={clear:[18000,1],closedSash:[650,.22],openDoor:[4800,.78]};
function rdRoomBus(ctx,out,name,opts={}){
 // v75 (Claude): a ConvolverNode refuses an IR at another sample rate than its context's (Chrome: 'buffer sample rate of 24000 does not match the context rate'), so the IR is made at the context's rate.
 const pcm=rdRoomPCM(name,Math.min(96000,ctx.sampleRate||24000),opts.seed??42),buf=ctx.createBuffer(2,pcm.channels[0].length,pcm.sampleRate);pcm.channels.forEach((a,i)=>buf.copyToChannel(a,i));
 const input=ctx.createGain(),filter=ctx.createBiquadFilter(),level=ctx.createGain(),dry=ctx.createGain(),wet=ctx.createGain(),conv=ctx.createConvolver();conv.normalize=false;conv.buffer=buf;filter.type='lowpass';filter.Q.value=.707;
 dry.gain.value=1;wet.gain.value=Number.isFinite(opts.wet)?Math.max(0,Math.min(.6,opts.wet)):.25;
 input.connect(filter);filter.connect(level);level.connect(dry);dry.connect(out);level.connect(conv);conv.connect(wet);wet.connect(out);
 function occlusion(mode){const p=RD_OCCLUSION[mode];if(!p)throw Error('unknown occlusion');filter.frequency.setTargetAtTime(Math.min(p[0],ctx.sampleRate*.45),ctx.currentTime,.08);level.gain.setTargetAtTime(p[1],ctx.currentTime,.08);}
 occlusion(opts.occlusion||'clear');return {input,occlusion,dispose(){for(const n of [input,filter,level,dry,wet,conv])n.disconnect();}};
}
if(typeof module!=='undefined')module.exports={RD_ROOMS,RD_OCCLUSION,rdRoomPCM,rdRoomBus};
