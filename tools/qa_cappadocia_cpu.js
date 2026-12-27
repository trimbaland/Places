// Fast, browser-free regression for the recovered scene and shared hand panel.
// This exercises real geometry and input handlers with a synthetic panel/pose;
// it is not a GPU benchmark, visual review, or physical hand-tracking test.
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const THREE = require(path.join(root, 'vendor/three.min.js'));
const scene = new THREE.Scene();
const ctx = vm.createContext({ THREE, scene, console, Math, assert, GV: {},
  ENV: { hour: 6.075, time: 0, weather: 'clear' }, SCENV: { QA: true },
  TEX: { gv_limeS: { map: new THREE.Texture() } }, SHU: {},
  MATS: { gvolive: new THREE.MeshLambertMaterial({ name: 'gvolive' }), gvcypress: new THREE.MeshLambertMaterial({ name: 'gvcypress' }) },
  softUp: g => g, col: hex => new THREE.Color(hex).convertSRGBToLinear() });
const core = read('src/01_core.js').split('// ---------- location ----------')[0];
const valley = read('src/263_gv_valley.js') + '\n' + read('src/266_gv_village.js');
const spots = read('src/264_gv_life.js').split('function gvWalkable')[0];
vm.runInContext(core + '\n' + read('src/04_build_helpers.js') + '\n' + valley + '\n' + spots + `
gvValley();
const all = scene.children.slice(), tri = o => o.geometry.index.count / 3;
const total = all.reduce((n, o) => n + tri(o), 0);
assert(total > 0 && total < 230000, 'valley triangle budget');
assert(all.length <= 70, 'valley batch cap');
// The distant terrain must enclose the visible basin through a full 360°.
// Check the actual outer vertices rather than the formula that generated them.
const rim = all.find(o => o.name === 'gvValley0:gvBasin').geometry.attributes.position;
const heights = [];
for(let i=0;i<rim.count;i++) if(Math.hypot(rim.getX(i),rim.getZ(i))>2239) heights.push(rim.getY(i));
assert.equal(heights.length,196,'closed outer terrain ring');
assert(Math.min(...heights)>8,'outer terrain must not fall through horizon');
assert(heights[4]<40,'sunrise gap must remain low');
assert(all.every(o => o.geometry.attributes.position.array.every(Number.isFinite)), 'non-finite valley geometry');
console.log('PASS: closed 196-vertex terrain rim; lowest', Math.min(...heights).toFixed(1), 'm');
const design=GV.valleyDesignQA;
assert(design.ridges>=25 && design.chimneys===6 && design.rockCaves>=4,'ridge-dominated skyline: '+JSON.stringify(design));
assert(design.nearHouses>=15 && design.farHouses>=100 && design.openings>=100 && design.lanes===4,'layered village: '+JSON.stringify(design));
const probe=design.doorProbe;
assert(probe,'near door aperture');
scene.updateMatrixWorld(true);
const ray=new THREE.Raycaster(new THREE.Vector3(...probe.origin),new THREE.Vector3(...probe.dir),0,1.0);
const first=ray.intersectObjects(all,false)[0];
assert(first&&Math.abs(first.distance-probe.depth)<.015,'door ray must pass facade and reach recessed backing: '+(first&&first.distance));
console.log('PASS: ridge hierarchy, dwelling and lane counts, actual door opening ray',JSON.stringify(design));
const camera = new THREE.PerspectiveCamera(90, 1, .1, 6500), f = new THREE.Frustum(), p = new THREE.Matrix4();
const views = gvSpots().map(s => {
  camera.position.set(s.p[0], s.y === undefined ? 1.6 : s.y, s.p[1]);
  camera.lookAt(...s.look); camera.updateMatrixWorld(true);
  f.setFromProjectionMatrix(p.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const visible = all.filter(o => f.intersectsObject(o)), n = visible.reduce((a,o) => a + tri(o), 0);
  assert(n > 0 && n <= total && visible.length <= 70);
  return { spot: s.id, triangles: n, calls: visible.length, culled: total - n };
});
assert(views.length === 8 && views.filter(v => v.culled > 0).length === 8);
assert(views.find(v => v.spot === 'gv-suite').culled >= total * .2);
console.log('Valley geometry only:', total, 'triangles;', all.length, 'batches', JSON.stringify(views));
// Real fleet construction and instanced attributes; no shader compilation.
gvFleet(); GV.ready = true;
assert.equal(GV.flight.length, 70);
const snapshots = [];
for (const h of [5.59, 5.85, 6.075, 6.235, 6.62]) {
  ENV.hour = h; gvFly();
  assert(GV.envelopes.every(o => o.visible));
  const points = GV.flight.map(f => {
    const a = f.attr.aLift, i = f.index; return [a.getX(i), a.getY(i), a.getZ(i), a.getW(i)];
  });
  assert(points.every(p => p.every(Number.isFinite) && p[3] > 0));
  assert.equal(new Set(points.map(p => p.slice(0,3).join(','))).size, 70);
  snapshots.push(points);
}
assert(snapshots[0].every((p,i) => p.some((x,j) => Math.abs(x-snapshots.at(-1)[i][j]) > .01)));
for (const weather of ['rain','snow','shower']) {
  ENV.weather = weather; gvFly(); assert(GV.envelopes.every(o => !o.visible)); assert.equal(GV.burn, null);
}
ENV.weather = 'clear'; ENV.hour = 22; gvFly(); assert(GV.envelopes.every(o => !o.visible));
ENV.hour = 6.235; gvFly(); assert(GV.envelopes.every(o => o.visible));
console.log('PASS: 70 distinct moving flights; rain, snow, showers and night suppress, sunrise restores');
`, ctx);

// Real shared XR handlers, no gamepad/controller. Stub rendering and external
// side effects only, then dispatch real point/pinch and joint-pose events.
const panel = read('src/14_xr_panel.js');
const headset = read('src/14_xr_headset_vr.js');
const hctx = vm.createContext({ THREE, assert, console, XR: { aims: [], loading: null },
  ENV: { hour: 6.075, weather: 'rain' }, SND: { on: false }, LOC: { id: 'cappadocia' },
  localStorage: { getItem: () => null, setItem() {} }, camera: new THREE.PerspectiveCamera(),
  fmtTime: h => String(h), sndUnlock() {}, xlPinch: () => false, XL: { on: false } });
vm.runInContext(panel.split('function xuiTexMesh')[0] + '\n' +
  panel.slice(panel.indexOf('function xuiShow('), panel.indexOf('function xrUiPlace(')) + '\n' +
  panel.slice(panel.indexOf('function xuiAt('), panel.indexOf('// ---------- the loading card')) + '\n' +
  headset.slice(headset.indexOf('function xrSelect('), headset.indexOf('const _xo')) + '\n' + spots + `
const SPOTS = gvSpots(); let chosen = null, swaps = [];
function xrGoSpot(s) { chosen = s.id; }
function placeSwap(id) { swaps.push(id); }
function setWeather(w) { ENV.weather = w; }
function xuiPlaceNow() {}
function xuiDraw() { XUI.drawT = XUI.t; XUI.dirty = false; XUI.clock = fmtTime(ENV.hour); XUI.sndState = '0'; }
XUI.g = new THREE.Group(); XUI.panel = { m: new THREE.Object3D() };
XUI.panel.m.position.set(.13, 1.2, -.5); XUI.panel.m.rotation.set(-.56, .31, 0);
XUI.panel.m.updateMatrixWorld(true);
XUI.orb = { m: new THREE.Object3D() }; XUI.orb.m.visible = false;
XUI.wrist = { m: new THREE.Object3D() }; XUI.wrist.m.visible = false;
XUI.needPlace = 0;
const tip = { visible: true, matrix: new THREE.Matrix4() };
const a = { isHand: true, handed: 'right', hand: { joints: { 'index-finger-tip': tip } } };
XR.aims = [a]; // no gamepad, controller, or second hand
const hit = (b, z) => XUI.panel.m.localToWorld(new THREE.Vector3(
  (b.x+b.w/2)/XUI.W*XUI.PW-XUI.PW/2,
  (1-(b.y+b.h/2)/XUI.H)*XUI.PH-XUI.PH/2,z));
const button = id => ({ id, x: 100, y: 120, w: 200, h: 100 });
function pinch(id) {
  const b = button(id); XUI.btns = [b]; XUI.t += 1;
  const o = hit(b,.5), d = hit(b,0).sub(o).normalize();
  const ui = xrUiRay(o,d,a); assert(ui && ui.kind === 'panel');
  a.tgt = { ui }; xrSelect(a);
}
function poke(id) {
  const b = button(id); XUI.btns = [b]; XUI.t += 1;
  for (const z of [.06,.04,.012,.004,-.01,-.01,.05]) {
    tip.matrix.makeTranslation(...hit(b,z).toArray()); xrUiUpdate(.05);
  }
}
pinch('w:clear'); assert.equal(ENV.weather,'clear');
poke('w:rain'); assert.equal(ENV.weather,'rain');
pinch('sp:gv-tea'); assert.equal(chosen,'gv-tea');
poke('sp:gv-pool'); assert.equal(chosen,'gv-pool');
pinch('p:6.235'); assert(Math.abs(ENV.hour-6.235)<1e-8);
pinch('pl:santorini'); assert.equal(swaps.length,0);
poke('pl:santorini'); assert.deepEqual(swaps,['santorini']);
pinch('hide'); assert.equal(XUI.open,false); assert(XUI.orb.m.visible);
console.log('PASS: controller-free panel pinch and poke, weather, seats, overhead time, two-step place switch, hide');
`, hctx);

// Targeted source-geometry regression for the pool wall and window sill
// underside/side pairs. Use the actual house/pool builders and zfight scanner,
// stubbing unrelated props and lights; the real browser still checks ALL faces,
// including the split baked geometry, furniture and lavender.
const gMats = new Proxy({}, {get(o,k){return o[k] ?? (o[k]=new THREE.MeshStandardMaterial({name:k}));}});
const gctx=vm.createContext({THREE,MATS:gMats,scene:new THREE.Scene(),SHU:{},console,assert,window:{__ZN:1000},
  softUp:g=>g,cover(){},colRect(){},kitSteam(){return {mat:{uniforms:{uL:{value:new THREE.Color()}}}}}});
const scanner=read('tools/zfight.py').split("JS = r'''\n")[1].split("\n'''\n")[0];
// Load the real shared sky GLSL constants, not substitute stand-ins.
const renderSource=read('src/03_render.js');
const skyGLSL=renderSource.slice(renderSource.indexOf('const GLSL_NOISE ='),renderSource.indexOf('// JS replica of skyBase'));
vm.runInContext(core+'\n'+skyGLSL+'\n'+read('src/04_build_helpers.js')+'\n'+read('src/261_gv_house.js')+'\n'+read('src/262_gv_furnish.js')+'\n'+spots+`
const SPOTS=gvSpots();
function poseOf(s){return {pos:new THREE.Vector3(s.p[0],s.y===undefined?1.6:s.y,s.p[1])};}
gvFanus=()=>{}; gvRound=()=>{}; gvShell(); gvPool();
assert(GV.water.material.transparent && !GV.water.material.depthWrite);
assert(GV.water.material.extensions.derivatives);
assert(GV.water.material.fragmentShader.includes('vec3 skyR(vec3 R)'));
assert(GV.water.material.fragmentShader.includes('fwidth(uv)'));
assert.equal(GV.water.geometry.index.count,6);
assert.equal(GV.water.position.y,.47);
console.log('PASS: existing pool plane, shared sky reflection and derivative-filtered ripple shader');
const bottom=SB.b.get(MATS.gvTeal).list.slice(0,5).map(g=>{g.computeBoundingBox();return g.boundingBox.min.y;});
// Base, sides and ends: preserve exposed tops but avoid near-coplanar bottoms.
assert(Math.abs(bottom[0]-bottom[1])>=.0039);
assert(Math.abs(bottom[1]-bottom[2])>=.0044);
assert(Math.abs(bottom[0]-bottom[2])>=.0084);
assert(Math.abs(bottom[1]-bottom[3])<.00001 && Math.abs(bottom[2]-bottom[4])<.00001);
SB.build(scene,'static');
const scan=(${scanner});
for(const [mat,p,threshold] of [['gvTeal',[4.64,.04,-4.62,5],.0044],['gvStone',[-4.04,.59,.1,1.3],.0044]]){
  const groups=JSON.parse(scan([.02,p])).groups.filter(g=>g.a.startsWith('static:'+mat+' [')&&g.b.startsWith('static:'+mat+' [')&&g.nrm[1]<-.9&&Math.hypot(g.at[0]-p[0],g.at[1]-p[1],g.at[2]-p[2])<.7);
  assert(groups.length>0 && groups.every(g=>g.sep>=threshold),mat+' near-depth candidate: '+JSON.stringify(groups));
  console.log('PASS: targeted '+mat+' near-depth groups; minimum separation '+Math.min(...groups.map(g=>g.sep))*1000+' mm');
}
`,gctx);

// Actual seeded west-lavender source geometry, including the Round 4 baseline.
require('./qa_cappadocia_lavender.js');

// Shared material construction must preserve textures when present and
// create intentionally untextured defaults with null rather than undefined.
const render=read('src/03_render.js'), start=render.indexOf('function makeMaterials()'),
  end=render.indexOf('\n}',start)+2;
const mapCtx=vm.createContext({THREE,assert,console,TEX:{foliage:new THREE.Texture(),labels:new THREE.Texture()},GLSL_NOISE:'',
  installGrade(){},texMat(){},col:hex=>new THREE.Color(hex),
  stdMat(name,opts){if('map' in opts){assert.notEqual(opts.map,undefined,name);
    if(name==='foliage'||name==='leafVC')assert.equal(opts.map,mapCtx.TEX.foliage);}},
});
// The shared material factory returns nothing and calls stdMat/texMat only.
vm.runInContext(render.slice(start,end)+'\nmakeMaterials();',mapCtx);
console.log('PASS: optional shared map defaults, existing foliage texture preserved');
