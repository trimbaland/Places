// Optional v78 WebXR trial. Install after labInstall and before swSnapshot.
// No frame is skipped, interpolated, or reprojected here. No new GPU resources.
function rdQuestInstall() {
  if (window.__rdQuest) return window.__rdQuest;
  const foveate=window.xrFoveate, stats=window.xrStats, jump=window.xrJumpTo,
        swap=window.placeSwap,loop=window.xrLoop;
  if (![foveate,stats,jump,swap,loop].every(f=>typeof f==='function')) return null;
  let lastSession=null,place=null, rate=0, span=0, frames=0, late=0, streak=0, paused=false;
  const report={requests:0,queued:0,ignoredPage:0,ignoredSession:0};
  // r128 renderer.setAnimationLoop after setSession also starts window RAF.
  // A page tick has no XRFrame and cannot update the headset camera.
  window.xrLoop=function(t,frame) {
    if (!XR.on || !XR.session) return;
    if (!frame) { report.ignoredPage++;return; }
    if (frame.session!==XR.session) { report.ignoredSession++;return; }
    return loop(t,frame);
  };
  function clear() { span=frames=late=streak=0; }
  function boundary() {
    clear(); paused=false; rate=0; XR.st=null;
    XR.ft=XR.fFast=XR.fSlow=XR.fovFloor=0; XR.fDownT=-1e9;
  }
  const end=window.xrEnd;
  if (typeof end==='function') window.xrEnd=function() {
    try { return end.apply(this,arguments); }
    finally { lastSession=place=null;clear(); }
  };
  window.xrStats=function(dt) {
    // The original sampler runs before xrLoop checks XR.loading.
    if (XR.loading) return;
    if (!XR.st || place!==LOC.id || XR.session!==lastSession) {
      boundary(); place=LOC.id; lastSession=XR.session;
    }
    return stats(dt);
  };
  window.xrFoveate=function(dt) {
    const s=XR.session;
    if (!s || XR.loading || window.__rdPerf?.run || (s.visibilityState && s.visibilityState!=='visible') ||
        !(dt>0 && dt<.2)) { clear();paused=true;return; }
    const hz=s.frameRate || XR_HZ;
    if (paused || rate!==hz) {
      rate=hz;paused=false;clear();XR.ft=XR.fSlow=XR.fFast=0;
    }
    // Retain the existing fast response to major slowdowns and its recovery.
    const was=XR.fov;
    foveate(dt);
    const cap=Math.min(XR.fovMax ?? .5,.5);
    if (XR.fov!==was || XR.fov>=cap) { clear();return; }
    span+=dt;frames++;if (dt*hz>1.5) late++;
    if (span<.5-1e-8) return;
    // Ignore one-off hitches. Two half-second windows with recurrent misses
    // catch periodic late frames that can sit below the old moving average.
    streak=late>=2 && late/frames>=.07 ? streak+1 : 0;
    span=frames=late=0;
    if (streak<2) return;
    clear();
    if (typeof s.renderState?.baseLayer?.fixedFoveation!=='number') return;
    const next=Math.min(cap,was+.25);
    xrSetFov(next);
    XR.fSlow=XR.fFast=0;
    if (Math.abs(s.renderState.baseLayer.fixedFoveation-next)>.01) return;
    XR.fov=next;report.requests++;
    if (XR.t-XR.fDownT<12) XR.fovFloor=next;
  };
  // The v78 switch opens its loading card synchronously, before awaiting
  // the fetch. Scope state to the actual swap promise, independent of the
  // UI functions that are restored by the engine snapshot.
  window.placeSwap=function(id) {
    const current=XR.session, eligible=XR.on && !XR.loading && !SW.busy;
    const result=swap.apply(this,arguments);
    if (!eligible || !XR.loading || !result || typeof result.then!=='function') return result;
    const L=window.__labS;
    if (L?.vis && typeof labVisitSave==='function') {
      try { labVisitSave(L.vis,'left'); } catch(e) { /* logging is optional */ }
      L.vis=null;
    }
    boundary();
    return result.then(ok=>{
      if (ok && XR.on && XR.session===current) {
        // The base switch sets .25 even when Sharpest edges was selected.
        if (XR.fovMax===0) { XR.fov=0;xrSetFov(0); }
        XR.last=0;boundary();
        lastSession=current;place=LOC.id;
      }
      return ok;
    });
  };
  window.xrJumpTo=function(x,z,yaw,spot,pose) {
    // The async loader cannot ask an expired frame for a fresh pose.
    // xrLoop already consumes this structure on the next active frame.
    if (XR.on && XR.loading && !pose) {
      XR.pending={x,z,yaw,spot}; report.queued++;return;
    }
    return jump(x,z,yaw,spot,pose);
  };
  return window.__rdQuest=report;
}
