// Inject only into the local QA browser. Exercise the vendored r128 WebXR
// manager and Places' XR loop with two synthetic eyes. No network or db.
(() => {
  const replace = (obj,k,v) => Object.defineProperty(obj,k,{configurable:true,value:v});
  const sim = window.routeSim = {yaw:0,now:1000,expired:0,active:false,pose:null,frames:0,next:null};
  class Transform {
    constructor(p,q) {
      this.position=p; this.orientation=q;
      this.matrix = new THREE.Matrix4().compose(new THREE.Vector3(p.x,p.y,p.z),
        new THREE.Quaternion(q.x,q.y,q.z,q.w),new THREE.Vector3(1,1,1)).elements;
    }
  }
  class Frame {
    getViewerPose(space) {
      if(!sim.active) {
        sim.expired++;
        // Record the out-of-callback call. Allow a permissive runtime to finish
        // loading so we can also compare the destination with a direct boot.
        if(sim.strict)throw new DOMException('Inactive animation frame','InvalidStateError');
      }
      const m=new THREE.Matrix4().makeRotationY(sim.yaw).setPosition(0,1.18,0);
      if(space && space.offset)m.premultiply(space.offset);
      const tr = mat => {
        const p=new THREE.Vector3(), q=new THREE.Quaternion(); mat.decompose(p,q,new THREE.Vector3());
        return new Transform(p,q);
      };
      const pose = {transform:tr(m),views:[-1,1].map(sign=>({
        eye:sign<0?'left':'right',
        transform:tr(m.clone().multiply(new THREE.Matrix4().makeTranslation(sign*.032,0,0))),
        projectionMatrix:new THREE.PerspectiveCamera(96,1,.1,camera.far).projectionMatrix.elements
      }))};
      if(space && space.offset)sim.pose=pose;
      return pose;
    }
    getPose(){return null}
    getJointPose(){return null}
  }
  class Layer {
    constructor(s,gl,opt) {this.framebuffer=null; this.fixedFoveation=0; this.scale=opt.framebufferScaleFactor;}
    getViewport(v){return {x:v.eye==='left'?0:160,y:0,width:160,height:160}}
  }
  class Session extends EventTarget {
    constructor(){super();this.inputSources=[];this.supportedFrameRates=[72,90];this.frameRate=90;this.renderState={};this.visibilityState='visible';}
    updateRenderState(o){Object.assign(this.renderState,o)}
    async updateTargetFrameRate(hz){this.frameRate=hz}
    async requestReferenceSpace(){return {getOffsetReferenceSpace:t=>({offset:new THREE.Matrix4().fromArray(t.matrix).invert()})}}
    requestAnimationFrame(fn){sim.next=fn;return ++sim.frames}
    cancelAnimationFrame(){sim.next=null}
    async end(){this.dispatchEvent(new Event('end'))}
  }
  replace(window,'XRFrame',Frame);replace(window,'XRRigidTransform',Transform);replace(window,'XRWebGLLayer',Layer);
  replace(navigator,'xr',{isSessionSupported:async()=>true,requestSession:async()=>new Session()});
  localStorage.setItem('places-sound','off');
  sim.frame = (yaw=0,ms=1000/72) => {
    sim.yaw=yaw*Math.PI/180;sim.now+=ms;
    const fn=sim.next;sim.next=null;sim.active=true;
    try {fn(sim.now,new Frame())} finally {sim.active=false}
  };
  sim.prepare = async () => {
    QA_STATE.paused=true; QA_STATE.freeze=false;SCENV.QA=false;
    const gl=renderer.getContext();
    replace(gl,'makeXRCompatible',async()=>{});
    window.sndWanted=()=>false;window.sndUnlock=()=>{};
    renderer.setPixelRatio(1);renderer.setSize(320,160,false);
    sim.gl=gl;sim.programs=()=>renderer.info.programs.map(p=>p.id);
    await xrStart();
    if(!XR.on||!sim.next)throw Error('XR session setup failed');
    return {hz:XR.session.frameRate,quality:QUALITY.level,scale:XR.session.renderState.baseLayer.scale};
  };
  sim.route = async () => {
    const p=placeSwap('newyork');
    if(XR.loading)sim.frame(0);
    const ok=await p;
    if(!ok) throw Error(window.__qaError||'Switch failed');
    return {ok,expired:sim.expired,loading:!!XR.loading};
  };
  sim.probe = () => {
    SCENV.QA=false;
    const spot=LOC.seats()[0].spot,s=SPOTS.find(e=>e.id===spot);
    // Make both the direct and the switched runs use the default seat. The
    // QA page would otherwise begin standing, unlike the normal app.
    if(!XR.cur || XR.cur.id!==spot)XR.pending={spot:s,x:s.p[0],z:s.p[1],yaw:yawPitchOf(poseOf(s).q)[0]};
    ENV.hour=SUNSET_H-(LOC.id==='riad'?.5:1);ENV.rate=0;ENV.sunset=null;ENV.sunMode=null;
    const rows=[], gl=sim.gl, seen=new Set(sim.programs());
    const tick=(degrees,phase)=>{
      const before=sim.programs(),pose0=sim.pose;
      const cap=SCENV.job?.face;
      sim.frame(degrees);gl.finish();
      const after=sim.programs(),fresh=after.filter(p=>!seen.has(p));after.forEach(p=>seen.add(p));
      let error=null;
      if(sim.pose && sim.pose!==pose0){
        const q=sim.pose.views[0].transform.orientation;
        error=+THREE.MathUtils.radToDeg(camera.quaternion.angleTo(q)).toFixed(5);
      }
      const {calls,triangles}=renderer.info.render;
      rows.push({phase,degrees,error,calls,triangles,fresh:fresh.length,delta:after.length-before.length,
        geos:renderer.info.memory.geometries,texs:renderer.info.memory.textures,cap,gl:gl.getError()});
    };
    for(let i=0;i<3;i++)tick(0,'entry');
    XR.fade=0;SCENV.job=null;SCENV.last=performance.now();
    for(const d of [0,35,90,150,180,-120,-60,0])tick(d,'look');
    SCENV.job={face:0};
    for(let i=0;i<7;i++)tick(0,'probe');
    ENV.hour=SUNSET_H+2;SCENV.last=performance.now();
    for(const d of [0,90,180,-90,0])tick(d,'night');
    return {id:LOC.id,seat:XR.cur?.id,programs:seen.size,expired:sim.expired,depth:XR.depthBits,
      warnings:!!xrLoop.warned,renderer:gl.getParameter(gl.VERSION),rows};
  };
})();
