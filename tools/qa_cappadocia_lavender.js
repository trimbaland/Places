// Reproduce the actual seeded terrace's west lavender using the shipped
// Three.js, plant kit, soft geometry helpers and the unchanged depth scanner.
// No renderer: the complete baked scene is still checked separately in CI.
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const THREE=require('../vendor/three.min.js'), read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const core=read('src/01_core.js').split('// ---------- location ----------')[0];
let scan=read('tools/zfight.py').split("JS = r'''\n")[1].split("\n'''\n")[0];
// Add diagnostic IDs, vertices and minimum-separation record, but change
// none of the triangle filters, pair tests, buckets, grouping or thresholds.
scan=scan.replace('const tris = [];','const tris = [], IDs=[];')
  .replace('tris.push([id,','IDs.push(t); tris.push([id,')
  .replace('g.n++; g.area += ov;', 'if(!g.details||sep<g.sep)g.details={sep,ov,at:[cx0,cy0,cz0],i:IDs[i],j:IDs[j],a:A.slice(1,10),b:B.slice(1,10)}; g.n++; g.area += ov;')
  .replace('n: g.n, area:', 'details:g.details,n: g.n, area:');
const src=[core,read('src/06_props.js').match(/^function latheG.*$/m)[0],
  read('src/04_build_helpers.js'),read('src/18_soft.js'),read('src/18_kit.js'),
  read('src/271_gv_house.js'),read('src/272_gv_furnish.js'),
  read('src/274_gv_life.js').split('function gvWalkable')[0]].join('\n');
const materialNames=[...new Set([...src.matchAll(/['"]([A-Z][A-Za-z0-9]+)['"]/g)].map(m=>'gv'+m[1])
  .concat([...src.matchAll(/MATS\.(\w+)/g)].map(m=>m[1]),['gvGlow0','gvGlow1','gvGlow3']))];
function run(fix){
  const scene=new THREE.Scene(), ctx=vm.createContext({THREE,Math,scene,console,assert,window:{__ZN:1000},
    PL:{},MATS:{},col:hex=>new THREE.Color(hex).convertSRGBToLinear()});
  return vm.runInContext(src+'\n'+`
    const SPOTS=gvSpots(); function poseOf(s){return {pos:new THREE.Vector3(s.p[0],s.y===undefined?1.6:s.y,s.p[1])};}
    function stdMat(n,opts){return MATS[n]=new THREE.MeshStandardMaterial({...opts,name:n});}
    for(const n of ${JSON.stringify(materialNames)})MATS[n]=new THREE.MeshStandardMaterial({name:n});
    for(const k of ['kitLeafV','kitFlowerV']){MATS[k].side=THREE.DoubleSide;MATS[k].vertexColors=true;}
    // Materials and the leaf geometry are already cached by the suite stage.
    kitLeafG(2);
    if(!${fix})gvLavenderDepth=()=>0;
    const stops=[], plant=gvPlant;
    gvPlant=(...args)=>{const a=SB.b.get(MATS.kitLeafV)?.list.length||0;
      plant(...args);stops.push({args,a,b:SB.b.get(MATS.kitLeafV).list.length});};
    // Stage 5, as in 15_main_staged_loading_loop.js and bakeSeed().
    const old=Math.random; Math.random=mulberry32(987654321+5*7919);
    try{gvTerrace();}finally{Math.random=old;}
    const pieces=SB.b.get(MATS.kitLeafV).list;
    const g=mergeGeos(pieces), o=new THREE.Mesh(g,MATS.kitLeafV);o.name='static:kitLeafV';scene.add(o);
    const report=JSON.parse((${scan})([.02,[-3.93,.40,-.72,.55]]));
    function pid(t){for(let i=0;i<pieces.length;i++){let n=pieces[i].index.count/3;if(t<n)return [i,t];t-=n;}}
    ({report,stops,fix:GV.lavenderDepthFix,idx:Array.from(g.index.array),pos:Array.from(g.attributes.position.array),
      sizes:pieces.map(p=>p.attributes.position.count),pair:report.groups[0].details,
      pairSource:[pid(report.groups[0].details.i),pid(report.groups[0].details.j)]})
  `,ctx);
}
const before=run(false), after=run(true), baseline=before.report.groups[0];
assert.equal(baseline.n,402,'did not reproduce the real R4 group');
assert.equal(baseline.area,.0536);
assert.equal(baseline.at.join(','),'-3.91,0.39,-0.73');
assert(Math.abs(before.pair.sep-.00277108786)<.000001);
assert.equal(before.pairSource[0][0],before.pairSource[1][0],'minimum pair must be faces of the same source stem');
assert.equal(before.pairSource[0][0]-before.stops[1].a,107,'unexpected west lavender piece');
assert.equal(after.fix,17,'exactly the seventeen thin flower stems should be corrected');
assert.deepEqual(Array.from(before.idx),Array.from(after.idx));assert.deepEqual(Array.from(before.sizes),Array.from(after.sizes));
const west=before.stops[1];let offset=0,maxMove=0,changed=0;
for(let i=0;i<before.sizes.length;i++){let moved=false;for(let j=0;j<before.sizes[i];j++){
  const k=3*(offset+j), d=Math.hypot(...[0,1,2].map(c=>after.pos[k+c]-before.pos[k+c]));
  maxMove=Math.max(maxMove,d);moved ||= d>1e-8;
} if(moved){changed++;assert(i>=west.a&&i<west.b,'modified another plant');}offset+=before.sizes[i];}
assert.equal(changed,17);assert(maxMove<.000842,'atlas position tolerance exceeded');
assert(after.report.groups.every(g=>g.sep>=.0038&&g.sep>=2*Math.max(g.dist,.3)**2/(.1*65536)));
console.log('PASS: real R4 402-pair lavender group; minimum source pair',JSON.stringify(before.pairSource),
  '2.771 -> '+(after.report.groups[0].details.sep*1000).toFixed(3)+' mm, '+changed+' stems, max vertex movement '+(maxMove*1000).toFixed(3)+' mm. All indices unchanged.');
