const assert=require('node:assert/strict'),{RD_SOUND_VARIANTS,rdSoundPCM,rdSoundPlay}=require('../../rd/R4/18_rd_sound.js');
let count=0,bytes=0,ms=0;
for(const [kind,variants] of Object.entries(RD_SOUND_VARIANTS))for(const variant of variants){
 const t=Date.now(),a=rdSoundPCM(kind,{variant,seed:12});ms+=Date.now()-t;
 const b=rdSoundPCM(kind,{variant,seed:12}),c=rdSoundPCM(kind,{variant,seed:13});
 let rms=0,peak=0,changed=false;
 for(let i=0;i<a.samples.length;i++){const x=a.samples[i];assert.ok(Number.isFinite(x)&&Math.abs(x)<=.721);assert.equal(x,b.samples[i]);changed||=x!==c.samples[i];rms+=x*x;peak=Math.max(peak,Math.abs(x));}
 assert.ok(changed&&rms/a.samples.length>.00001);assert.ok(a.samples[0]===0&&a.samples.at(-1)===0,'endpoints are silent');count++;bytes+=a.samples.byteLength;
 console.log(kind,variant,a.duration+'s','RMS',Math.sqrt(rms/a.samples.length).toFixed(3),'peak',peak.toFixed(3));
}
let started=false,stopped=false,disconnected=0;const node=()=>({connect(){},disconnect(){disconnected++}});
const ctx={currentTime:1,createBuffer:()=>({copyToChannel(){}}),createBufferSource:()=>({...node(),start(t){assert.equal(t,2);started=true;},stop(){stopped=true;this.onended();}}),createGain:()=>({...node(),gain:{value:0}})};
const q=rdSoundPlay(ctx,{},'fire',{duration:1,when:2});assert.ok(started);q.stop();assert.ok(stopped);assert.equal(disconnected,2);
console.log('PASS',count,'variants; total bytes',bytes,'generation ms',ms,'(JS host only; not device audio CPU)');
