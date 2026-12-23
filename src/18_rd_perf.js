// R1: opt-in device probe. No material, shader, texture or light changes.
// Install before swSnapshot() so wrappers survive in-headset place switches.
const PERF_FEATURES = [];
function rdPerfInstall() {
  if (window.__rdPerf || new URLSearchParams(location.search).get('rdperf') === '0') return; // always installed since v69 (the live artifact can't take a query)
  const S = window.__rdPerf = { run: null, report: '', last: null, copied: '', installed: true };
  const wrap = (name, fn) => { const old = window[name]; if (typeof old === 'function') window[name] = function (...args) { return fn(old, this, args); }; };
  const now = () => performance.now();
  const pct = (a, p) => { if (!a.length) return null; const b = a.slice().sort((x,y)=>x-y); return b[Math.max(0,Math.ceil(p*b.length)-1)]; };
  const fmt = x => x == null ? '-' : x.toFixed(1);
  const progIds = () => (renderer.info.programs || []).map(p=>p.id);
  const fovLayer = () => XR.session && XR.session.renderState.baseLayer;
  const currentFov = () => { const l = fovLayer(); return l && typeof l.fixedFoveation === 'number' ? l.fixedFoveation : null; };
  const active = id => S.run && S.run.stage >= 0 && S.run.steps[S.run.stage]?.id === id;
  const dirty = () => { if (typeof XUI !== 'undefined') XUI.dirty = true; };
  const status = () => S.run ? (S.run.stage < 0 ? 'Warming up' : (S.run.steps[S.run.stage]?.label || 'Collecting GPU results')) : S.report ? 'Report ready' : 'Ready: keep the view still';
  const refresh = () => {
    dirty();
    if (S.hud) { S.hud.hidden = !S.run; S.hud.textContent = status() + ' · stay still (tap to cancel)'; }
  };
  function defaultFeatures() {
    const out = [];
    if (SHU.uPom && SHU.uPom.value > 0) out.push({id:'pom',label:'Depth off',off(){const u=SHU.uPom,v=u.value;u.value=0;return ()=>{u.value=v;};}});
    if (typeof ROOMS !== 'undefined' && ROOMS.beams && ROOMS.beams.length) out.push({id:'beams',label:'Beams off',off(){const a=ROOMS.beams.flatMap(b=>[b.mesh,b.pts]).filter(Boolean).map(o=>[o,o.visible]);a.forEach(([o])=>o.visible=false);return ()=>a.forEach(([o,v])=>o.visible=v);}});
    if (typeof seaReflOn==='function' && seaReflOn() && ['santorini','capri'].includes(LOC.id)) out.push({id:'sea',label:'Sea refl off',off(){return ()=>{};}});
    if (renderer.shadowMap && typeof renderer.shadowMap.render==='function') out.push({id:'shadow',label:'Shadow pass off',off(){const sm=renderer.shadowMap, f=sm.render;sm.render=()=>{};return ()=>{sm.render=f;sm.needsUpdate=true;};}});
    if (XR.on && currentFov()!==null) for (const v of [0,.25,.5]) out.push({id:'fov'+v,label:'Fov '+v,off(){const before=currentFov();xrSetFov(v);if(Math.abs(currentFov()-v)>.01){xrSetFov(before);throw Error('foveation rejected');}return ()=>xrSetFov(before);}});
    return out;
  }
  function restoreStage(R) {
    if (R.undo) { const u=R.undo;R.undo=null;try{u();}catch(e){R.notes.push('restore failed: '+e.message);} }
    for(const [u,v] of R.seaUniforms){u.value=v;} R.seaUniforms.clear();
  }
  function clearQueries(R) {
    if(!R.gl) return;
    for(const q of R.queries) try{R.gl.deleteQuery(q.q);}catch(e){}
    R.queries.length=0;
  }
  function poll(R) {
    if(!R.ext || !R.gl) return;
    const g=R.gl,e=R.ext;
    try {
      if(g.isContextLost() || g.getParameter(e.GPU_DISJOINT_EXT)) { R.disjoint=true;clearQueries(R);R.ext=null;R.rows.forEach(x=>x.gpu.length=0);return; }
      R.queries=R.queries.filter(q=>{
        if(!g.getQueryParameter(q.q,g.QUERY_RESULT_AVAILABLE))return true;
        const ns=g.getQueryParameter(q.q,g.QUERY_RESULT);if(Number.isFinite(ns))q.row.gpu.push(ns/1e6);
        g.deleteQuery(q.q);return false;
      });
    }catch(e){clearQueries(R);R.ext=null;R.notes.push('GPU timer unavailable');}
  }
  function format(R, reason) {
    const lines=['R1 '+R.place+' '+(R.xr?'XR '+R.hz+'Hz':'phone/desktop')+' '+R.size+' '+R.quality,
      'View '+R.view+' · hour '+R.hour.toFixed(2)+' · fov '+(R.fov??'-'),
      'step | n | p50/p95 ms | >15ms% | GPU p50 | calls/tris'];
    for(const row of R.rows) {
      const a=row.dt;
      lines.push(row.label+' | '+a.length+' | '+fmt(pct(a,.5))+'/'+fmt(pct(a,.95))+' | '+fmt(a.length?100*a.filter(v=>v>15).length/a.length:null)+' | '+fmt(pct(row.gpu,.5))+'('+row.gpu.length+') | '+(pct(row.calls,.5)??'-')+'/'+(pct(row.tris,.5)??'-'));
    }
    lines.push('Programs new '+R.newIds.size+' · textures count '+R.texCount+' · boot ms '+R.bootMs);
    lines.push('GPU sampled step work; counts total all passes, both eyes in XR.');
    lines.push('Bloom skipped: not used in XR; phone alternate variant not verified.');
    if(R.disjoint)lines.push('GPU disjoint: samples discarded.');
    lines.push(reason==='complete'?'Complete; settings restored.':'Stopped: '+reason);
    return lines.concat(R.notes.slice(0,3)).slice(0,25).join('\n');
  }
  function finish(reason) {
    const R=S.run;if(!R)return S.report;
    S.run=null;restoreStage(R);poll(R);clearQueries(R);
    try { ENV.rate=R.rate;ENV.sunset=R.sunset;ENV.sunMode=R.sunMode; }catch(e){R.notes.push('time restore failed');}
    if(R.xr && XR.on && R.fov!==null && currentFov()!==null)xrSetFov(R.fov);
    S.last=R;S.report=format(R,reason);
    if(typeof labSave==='function')labSave('perf',labS().sid+'_'+R.place+'_'+Date.now().toString(36),{place:R.place,xr:!!R.xr,reason,report:S.report}); // v75: Claude reads it from the db
    refresh();if(!XR.on)showReport();
    return S.report;
  }
  function next(R,t) {
    restoreStage(R);R.stage++;R.since=t;R.prev=null;
    if(R.stage>=R.steps.length){R.drain=t;return;}
    const f=R.steps[R.stage];
    try { if(f.off){const undo=f.off();R.undo=typeof undo==='function'?undo:typeof f.on==='function'?()=>f.on():null;} }
    catch(e){R.notes.push(f.label+' skipped: '+e.message);R.stage--;R.steps.splice(R.stage+1,1);next(R,t);return;}
    R.rows.push({label:f.label,dt:[],gpu:[],calls:[],tris:[]});refresh();
  }
  function start(opts={}) {
    if(XR.on&&typeof xrCostStart==='function'){S.report='';return xrCostStart();} // v81: in the headset, the cost map (head may move)
    if(S.run)return false;
    if(!renderer || !LOC || XR.loading || VR.active)return false;
    const g=renderer.getContext(),xr=!!XR.on, fov=currentFov();
    const custom=PERF_FEATURES.filter(f=>f&&f.id&&f.label&&typeof f.off==='function'&&typeof f.on==='function'&&(!f.available||f.available()));
    const steps=[{id:'base',label:'Baseline'},...defaultFeatures(),...custom].slice(0,12);
    const R={place:LOC.id,xr,hz:xr?(XR.session?.frameRate||72):0,quality:QUALITY.level,size:renderer.domElement.width+'x'+renderer.domElement.height,
      hour:ENV.hour,view:(XR.cur?.id||'current')+' '+camera.position.toArray().map(x=>x.toFixed(1)).join(','),fov,
      pos:camera.position.clone(),quat:camera.quaternion.clone(),rate:ENV.rate,sunset:ENV.sunset,sunMode:ENV.sunMode,steps,stage:-1,since:now(),prev:null,rows:[],undo:null,drain:null,notes:[],
      ids:new Set(progIds()),newIds:new Set(),texCount:renderer.info.memory.textures,bootMs:STAGE_TIMES.reduce((s,a)=>s+Number(a[1]||0),0),
      gl:g,ext:null,queries:[],seaUniforms:new Map(),disjoint:false,frames:0,ms:opts.testMs||5000};
    try{if(renderer.capabilities.isWebGL2)R.ext=g.getExtension('EXT_disjoint_timer_query_webgl2');}catch(e){}
    ENV.rate=0;ENV.sunset=null;ENV.sunMode=null;S.run=R;S.report='';S.copied='';
    if(!xr && typeof closeSheets==='function')closeSheets();
    refresh();return true;
  }
  wrap('step',(old,self,args)=>{
    const R=S.run;if(!R)return old.apply(self,args);
    const t=now();
    if(R.stage>=0 && R.drain===null && camera.position.distanceTo && camera.quaternion.angleTo && (camera.position.distanceTo(R.pos)>.20 || camera.quaternion.angleTo(R.quat)>.30)){finish('view moved; repeat while still');return old.apply(self,args);}
    if(R.place!==LOC.id||R.xr!==!!XR.on||XR.loading||(!R.xr&&document.hidden)||renderer.getContext().isContextLost()){finish('view/session changed');return old.apply(self,args);}
    poll(R);
    if(R.drain!==null){if(!R.queries.length||t-R.drain>1000)finish('complete');return old.apply(self,args);}
    if(t-R.since>=R.ms)next(R,t);
    if(R.drain!==null)return old.apply(self,args);
    const row=R.stage>=0?R.rows[R.rows.length-1]:null;
    if(row && R.prev!==null)row.dt.push(t-R.prev);
    R.prev=t;
    let q=null,info=renderer.info, ar=info.autoReset;
    if(row){info.autoReset=false;info.reset();
      try{if(R.ext&&R.frames++%4===0&&R.queries.length<16&&!R.gl.getQuery(R.ext.TIME_ELAPSED_EXT,R.gl.CURRENT_QUERY)){q=R.gl.createQuery();R.gl.beginQuery(R.ext.TIME_ELAPSED_EXT,q);}}catch(e){if(q)R.gl.deleteQuery(q);q=null;}
    }
    let failed=null;
    try{return old.apply(self,args);}catch(e){failed=e;throw e;}finally{
      if(q){try{R.gl.endQuery(R.ext.TIME_ELAPSED_EXT);R.queries.push({q,row});}catch(e){R.gl.deleteQuery(q);}}
      if(row){row.calls.push(info.render.calls);row.tris.push(info.render.triangles);info.autoReset=ar;}
      for(const id of progIds())if(!R.ids.has(id))R.newIds.add(id);
      if(failed||R.newIds.size)finish(failed?'render error':'new shader program detected');
    }
  });
  // Freeze the virtual view on phone; never freeze the real headset tracking.
  wrap('modeUpdate',(old,self,args)=>{if(!S.run||S.run.xr)return old.apply(self,args);});
  wrap('resTick',(old,self,args)=>{if(!S.run)return old.apply(self,args);});
  wrap('xrFoveate',(old,self,args)=>{if(!S.run)return old.apply(self,args);});
  wrap('seaReflStep',(old,self,args)=>{if(!active('sea'))return old.apply(self,args);const u=args[0]?.u?.uLandK;if(u){if(!S.run.seaUniforms.has(u))S.run.seaUniforms.set(u,u.value);u.value=0;}});
  wrap('placeSwap',(old,self,args)=>{if(S.run)finish('place switch');return old.apply(self,args);});
  wrap('xrEnd',(old,self,args)=>{if(S.run)finish('XR ended');const result=old.apply(self,args);if(S.report&&!XR.on)showReport();return result;});
  wrap('xuiLayout',(old,self,args)=>{
    old.apply(self,args);
    if(XUI.tab==='settings'){const row=['drafts','edge','refl'].map(id=>XUI.btns.find(b=>b.id===id));if(row.every(Boolean)){const bk=XUI.btns.find(b=>b.id==='bake'),all=bk?row.concat([bk]):row,n=all.length+1,x0=row[0].x,last=all[all.length-1],x1=last.x+last.w,g=bk?8:12,fs=bk?17:20,bw=(x1-x0-(n-1)*g)/n;all.forEach((b,i)=>{b.x=x0+(i+(i>2?1:0))*(bw+g);b.w=bw;b.fs=fs;});if(bk){row[0].label=showDrafts()?'Drafts: shown':'Drafts: hidden';row[2].label=seaReflOn()?'Reflections: on':'Reflections: off';row[1].sub=xrPic()==='sharp'?'full resolution':'keeps frame rate';}XUI.btns.push({id:'rdperf',label:bk?'Speed test':'Performance test',sub:bk?'what costs what':'what each part costs',x:x0+3*(bw+g),y:row[0].y,w:bw,h:row[0].h,fs});}else XUI.btns.push({id:'rdperf',label:'Performance test',x:30,y:548,w:205,h:35,fs:18});} // v69: fourth button in the Options row
    if(XUI.tab==='rdperf') XUI.btns.push({id:'rdperf:start',label:(S.run||XC)?'Cancel test':'Run test',x:30,y:594,w:250,h:52,fs:22},{id:'rdperf:copy',label:'Copy report',x:300,y:594,w:250,h:52,fs:22},{id:'rdperf:back',label:'Settings',x:570,y:594,w:210,h:52,fs:22});
  });
  wrap('xuiPress',(old,self,args)=>{
    const b=args[0];if(!b)return old.apply(self,args);if(!b.id.startsWith('rdperf')){if(S.run)finish('panel interaction');return old.apply(self,args);}
    if(XUI.t-XUI.lastPress<.28)return;XUI.lastPress=XUI.t;
    if(b.id==='rdperf'){XUI.tab='rdperf';if(XR.on&&!XC)start();} // v81b: in the headset the button starts the cost map at once
    else if(b.id==='rdperf:start'){XC?xrCostStop('cancelled'):S.run?finish('cancelled'):start();}
    else if(b.id==='rdperf:copy')copy();
    else if(b.id==='rdperf:back'){if(S.run)finish('cancelled');if(XC)xrCostStop('cancelled');XUI.tab='settings';}
    dirty();
  });
  wrap('xuiDraw',(old,self,args)=>{
    old.apply(self,args);if(XUI.tab!=='rdperf')return;
    const c=XUI.panel.ctx;const lines=XC?xrCostLines():S.run?[status(),'Stay seated and look at the same view.','Each stage lasts 5 seconds.']:S.report?S.report.split('\n'):(XR.on?['Performance test: what each part of this place costs','About 75 s. Parts of the place blink off and on; look round normally.','The result is saved for Claude automatically.']:['Performance test','Keep the same view for the whole run.','Tap Run test; copy the report when it finishes.']);
    if(S.copied)lines.push(S.copied);else if(S.report&&!S.run)lines.push('To send it: take a screenshot of this panel, or exit VR and copy it on the page.');
    lines.slice(0,21).forEach((s,i)=>xuiLabel(c,s.slice(0,111),30,177+i*19,16,'#f4efe4'));
    XUI.panel.tex.needsUpdate=true;
  });
  function copy(){
    if(!S.report)return;
    if(navigator.clipboard?.writeText)navigator.clipboard.writeText(S.report).then(()=>{S.copied='Copied';dirty();},()=>{S.copied='Copy unavailable in XR; exit VR and copy on page.';dirty();});
    else {S.copied='Copy unavailable in XR; exit VR and copy on page.';dirty();}
  }
  function showReport(){
    if(!S.report||XR.on)return;
    if(!S.dialog){
      const d=document.createElement('div');d.style.cssText='position:fixed;inset:8%;z-index:2147483000;background:#17262d;color:white;padding:12px;overflow:auto;border-radius:10px';
      const pre=document.createElement('textarea');pre.readOnly=true;pre.style.cssText='width:100%;height:75%;font:12px monospace';d.append(pre);
      for(const [label,fn] of [['Copy',()=>{pre.select();if(navigator.clipboard?.writeText)navigator.clipboard.writeText(pre.value).catch(()=>{});else document.execCommand('copy');}],['Close',()=>d.hidden=true]]){const b=document.createElement('button');b.textContent=label;b.onclick=fn;d.append(b);}
      document.body.append(d);S.dialog=d;S.text=pre;
    }
    S.text.value=S.report;S.dialog.hidden=false;
  }
  const pc=document.getElementById('pomChk');
  if(pc){const b=document.createElement('button');b.className='btn wide';b.textContent='Performance test';b.onclick=()=>{if(S.report)showReport();else start();};pc.closest('label').after(b);const again=document.createElement('button');again.className='btn';again.textContent='New performance test';again.onclick=()=>start();b.after(again);}
  const hud=document.createElement('button');hud.style.cssText='position:fixed;left:8px;top:8px;z-index:2147483000;background:#17262d;color:white;padding:8px;border-radius:6px';hud.hidden=true;hud.onclick=()=>finish('cancelled');document.body.append(hud);S.hud=hud;
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.run&&!XR.on)finish('page hidden');});
  S.start=start;S.cancel=()=>finish('cancelled');S.getReport=()=>S.report;S.showReport=showReport;
}
