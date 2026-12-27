// Generated from Quest-Tuner webxr/session-quality.mjs (v0.2.0); do not hand-edit policy.
const QuestSessionQuality = (() => {
// Quest Tuner shared XR policy v0.2.0. No DOM, network, GPU or system privileges.
// Frame callback intervals are pacing proxies, not compositor-dropped frames or GPU timings.
const QUALITY_VERSION = '0.2.0';
const QUALITY_MODES = Object.freeze({
  automatic: Object.freeze({scale:1, start:0.15, max:0.25}),
  comfort: Object.freeze({scale:0.9, start:0.25, max:0.5}),
  cinematic: Object.freeze({scale:1.05, start:0.1, max:0.25})
});
function qualityMode(mode) {
  return Object.hasOwn(QUALITY_MODES,mode) ? QUALITY_MODES[mode] : QUALITY_MODES.automatic;
}
class PacingMonitor {
  constructor() { this.reset(); }
  reset() { this.rate=null; this.prev=null; this.elapsed=0; this.samples=[]; this.last=null; this.hitches=0; }
  pause() { this.prev=null; this.elapsed=0; this.samples=[]; this.last=null; }
  sample(now, rate, eligible=true) {
    if (!eligible || !Number.isFinite(now) || !Number.isFinite(rate) || rate<60 || rate>144) {
      this.pause(); return null;
    }
    if (this.rate!==rate) { this.pause(); this.rate=rate; }
    if (this.prev===null || now<=this.prev) { this.pause(); this.prev=now; return null; }
    const dt=now-this.prev; this.prev=now;
    // Keep active-session hitches visible, but do not fill a window with a suspension gap.
    if (dt>250) {
      this.hitches++; this.elapsed=0;this.samples=[];
      return this.last={rate, observedHz:1000/dt,p95:dt,lateFraction:1,hitches:this.hitches,disruption:true,intervals:1};
    }
    this.samples.push(dt);this.elapsed+=dt;
    // Bound per-frame work and memory even for implausibly fast synthetic clocks.
    if (this.samples.length>2048) { this.pause();return null; }
    if (this.elapsed<2000) return null;
    const values=this.samples.sort((a,b)=>a-b), n=values.length, budget=1000/rate;
    const result={rate,observedHz:1000*n/this.elapsed,p95:values[Math.ceil(n*0.95)-1],
      lateFraction:values.filter(x=>x>budget*1.35).length/n,hitches:this.hitches,disruption:false,intervals:n};
    this.samples=[];this.elapsed=0;return this.last=result;
  }
}
function readFoveation(session) {
  try {
    const layer=session?.renderState?.baseLayer;
    const value=layer?.fixedFoveation;
    return Number.isFinite(value)&&value>=0&&value<=1?value:null;
  } catch { return null; }
}
function writeFoveation(session,value) {
  try {
    const layer=session?.renderState?.baseLayer;
    if (!layer || !('fixedFoveation' in layer)) return {status:'unsupported',reported:null};
    layer.fixedFoveation=value;
    const reported=readFoveation(session);
    return {status:reported!==null&&Math.abs(reported-value)<0.02?'reported':'unconfirmed',reported};
  } catch { return {status:'failed',reported:null}; }
}
class SessionQuality {
  constructor(mode='automatic') {
    this.mode=Object.hasOwn(QUALITY_MODES,mode)?mode:'automatic';
    this.profile=qualityMode(this.mode);this.monitor=new PacingMonitor();
    this.requested=this.profile.start;this.bad=0;this.good=0;this.rate=null;
    this.support='not requested';this.reported=null;this.active=false;
  }
  begin(session) {
    this.monitor.reset();this.bad=this.good=0;this.rate=null;this.requested=this.profile.start;this.active=true;
    this.apply(session);
  }
  apply(session) {
    const result=writeFoveation(session,this.requested);
    this.support=result.status;this.reported=result.reported;
  }
  tick(session,now,eligible=true) {
    if (!this.active) return null;
    const rate=session?.frameRate;
    if (!eligible || !Number.isFinite(rate) || rate<60 || rate>144 || (this.rate!==null&&rate!==this.rate)) {
      this.bad=this.good=0;this.monitor.pause();
    }
    this.rate=rate;
    const window=this.monitor.sample(now,rate,eligible);
    if (!window) return null;
    const budget=1000/rate;
    const bad=window.disruption||window.lateFraction>.08||window.p95>budget*1.35;
    const good=!window.disruption&&window.lateFraction<.015&&window.p95<budget*1.1;
    this.bad=bad?this.bad+1:0;this.good=good?this.good+1:0;
    // Never auto-supersample from capped FPS. Only restore the selected mode's original setting.
    // Avoid a single hitch or a hidden/teleport interval inducing a change.
    let next=this.requested;
    if (this.bad>=2) next=Math.min(this.profile.max,this.requested+.1);
    else if (this.good>=8) next=Math.max(this.profile.start,this.requested-.1);
    if (this.support==='reported'&&Math.abs(next-this.requested)>.001) {
      this.requested=Math.round(next*100)/100;this.apply(session);this.bad=this.good=0;
    }
    return this.snapshot();
  }
  stop() { this.active=false;this.bad=this.good=0; }
  snapshot() {
    return {version:QUALITY_VERSION,mode:this.mode,active:this.active,requestedScale:this.profile.scale,
      requestedFoveation:this.requested,reportedFoveation:this.reported,foveationStatus:this.support,
      timing:this.monitor.last?{...this.monitor.last}:null,activeHitches:this.monitor.hitches};
  }
}

return {QUALITY_VERSION,QUALITY_MODES,qualityMode,PacingMonitor,readFoveation,writeFoveation,SessionQuality};
})();
