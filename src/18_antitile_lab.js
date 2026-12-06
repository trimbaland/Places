// ===================== 18 GRAPHICS LAB: opt-in stochastic material anti-tiling =====================
// Experiment 01. Only organic repeatable opaque tangent-space PBR surfaces. WebGL2 only.
// No new texture assets, geometry, lighting or renderer-wide changes.
const LAB_AT_GLSL = `
// Stable triangular lattice, three translated samples. No rotating tangent frames.
// All derivatives are taken before cell-dependent control flow.
uniform float uLabAT;
vec2 labATOffset(vec2 p) {
  p = mod(p, 289.0);
  vec3 h = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  h += dot(h, h.yzx + 33.33);
  return fract((h.xx + h.yz) * h.zy);
}
void labATBasis(vec2 uv, out vec3 w, out vec2 a, out vec2 b, out vec2 c) {
  vec2 q = vec2(uv.x - uv.y * 0.577350269, uv.y * 1.154700538) * 0.8;
  vec2 i = floor(q), f = fract(q);
  b = labATOffset(i + vec2(1.0, 0.0));
  c = labATOffset(i + vec2(0.0, 1.0));
  if (f.x + f.y <= 1.0) {
    a = labATOffset(i);
    w = vec3(1.0 - f.x - f.y, f.x, f.y);
  } else {
    a = labATOffset(i + 1.0);
    w = vec3(f.x + f.y - 1.0, 1.0 - f.y, 1.0 - f.x);
  }
  w = max(w, 0.0);
  w = w*w*w;
  w /= max(dot(w, vec3(1.0)), 1e-6);
}
vec4 labATData(sampler2D tex, vec2 uv, vec2 dx, vec2 dy, vec3 w, vec2 a, vec2 b, vec2 c) {
  if (uLabAT < 0.5) return texture2D(tex, uv);
  return w.x * textureGrad(tex, uv+a, dx, dy) + w.y * textureGrad(tex, uv+b, dx, dy) + w.z * textureGrad(tex, uv+c, dx, dy);
}
vec4 labATColor(sampler2D tex, vec2 uv, vec2 dx, vec2 dy, vec3 w, vec2 a, vec2 b, vec2 c) {
  if (uLabAT < 0.5) return mapTexelToLinear(texture2D(tex, uv));
  return w.x * mapTexelToLinear(textureGrad(tex, uv+a, dx, dy)) + w.y * mapTexelToLinear(textureGrad(tex, uv+b, dx, dy)) + w.z * mapTexelToLinear(textureGrad(tex, uv+c, dx, dy));
}
uniform float uLabTile;
uniform float uLabRaw;
vec4 labATTriData(sampler2D tex, vec3 p, vec3 dx, vec3 dy, vec3 w) {
  return w.x*textureGrad(tex,p.yz,dx.yz,dy.yz) +
         w.y*textureGrad(tex,p.zx,dx.zx,dy.zx) +
         w.z*textureGrad(tex,p.xy,dx.xy,dy.xy);
}
vec4 labATTriColor(sampler2D tex, vec3 p, vec3 dx, vec3 dy, vec3 w) {
  return w.x*mapTexelToLinear(textureGrad(tex,p.yz,dx.yz,dy.yz)) +
         w.y*mapTexelToLinear(textureGrad(tex,p.zx,dx.zx,dy.zx)) +
         w.z*mapTexelToLinear(textureGrad(tex,p.xy,dx.xy,dy.xy));
}
vec2 labATSlope(vec4 t) {
  vec3 n=t.xyz*2.0-1.0;
  return n.xy/max(n.z,0.15);
}
vec4 labATTriNormal(sampler2D tex, vec3 p, vec3 dx, vec3 dy, vec3 w, out vec3 slope) {
  vec4 a=textureGrad(tex,p.yz,dx.yz,dy.yz);
  vec4 b=textureGrad(tex,p.zx,dx.zx,dy.zx);
  vec4 c=textureGrad(tex,p.xy,dx.xy,dy.xy);
  vec2 sa=labATSlope(a), sb=labATSlope(b), sc=labATSlope(c);
  slope=w.x*vec3(0.0,sa.x,sa.y)+w.y*vec3(sb.y,0.0,sb.x)+w.z*vec3(sc.x,sc.y,0.0);
  return w.x*a+w.y*b+w.z*c;
}

`;

function labATPatchShader(fs, chunks) {
  const args = 'vUv, labDx, labDy, labW, labA, labB, labC';
  const map = chunks.map_fragment;
  const rough = chunks.roughnessmap_fragment;
  const normal = chunks.normal_fragment_maps;
  const mapRead = /texture2D\(\s*map\s*,\s*vUv\s*\)/;
  const decode = /texelColor\s*=\s*mapTexelToLinear\(\s*texelColor\s*\)\s*;/;
  const roughRead = /texture2D\(\s*roughnessMap\s*,\s*vUv\s*\)/;
  const normalRead = /texture2D\(\s*normalMap\s*,\s*vUv\s*\)/g;
  const includes = ['map_fragment', 'roughnessmap_fragment', 'normal_fragment_maps'];
  if (!includes.every(k => fs.includes('#include <' + k + '>')) ||
      !mapRead.test(map) || !decode.test(map) || !roughRead.test(rough) ||
      !/texture2D\(\s*normalMap\s*,\s*vUv\s*\)/.test(normal)) {
    throw new Error('Graphics Lab: unsupported material shader layout');
  }
  const setup = 'vec2 labDx = dFdx(vUv), labDy = dFdy(vUv), labA, labB, labC;\n' +
    'vec3 labW;\nlabATBasis(vUv, labW, labA, labB, labC);\n' +
    'vec3 labP=vWPos/max(uLabTile,0.01), labPx=dFdx(labP), labPy=dFdy(labP);\n' +
    'vec3 labGeo=normalize(inverseTransformDirection(normalize(vNormal),viewMatrix));\n' +
    'vec3 labTriW=pow(abs(labGeo),vec3(4.0)); labTriW/=max(dot(labTriW,vec3(1.0)),1e-6);\n' +
    'vec3 labSlope=vec3(0.0); vec4 labN;\n' +
    'if (uLabAT>1.5) labN=labATTriNormal(normalMap,labP,labPx,labPy,labTriW,labSlope);\n' +
    'else labN=labATData(normalMap, ' + args + ');\n';
  const mapPatched=map.replace(mapRead, '(uLabAT>1.5 ? labATTriColor(map,labP,labPx,labPy,labTriW) : labATColor(map, ' + args + '))').replace(decode, '');
  const roughPatched=rough.replace(roughRead, '(uLabAT>1.5 ? labATTriData(roughnessMap,labP,labPx,labPy,labTriW) : labATData(roughnessMap, ' + args + '))');
  // Mode C: project the encoded height slopes into the shared world tangent plane.
  // This preserves the true geometric normal when the source normal map is flat.
  const normalPatched='if (uLabAT>1.5) {\n' +
    '  vec3 g=labSlope-labGeo*dot(labGeo,labSlope);\n' +
    '  normal=normalize(normal+mat3(viewMatrix)*g*normalScale.x);\n' +
    '} else {\n'+normal.replace(normalRead, 'labN')+'\n}\n';
  fs = fs.replace(normalRead, 'labN');
  fs = fs.replace('#include <map_fragment>', setup+mapPatched+'\nif (uLabRaw>0.5) { gl_FragColor=linearToOutputTexel(diffuseColor); return; }\n');
  fs = fs.replace('#include <roughnessmap_fragment>', roughPatched);
  fs = fs.replace('#include <normal_fragment_maps>', normalPatched);
  return fs;
}
function labATState() {
  const q=new URLSearchParams(window.location.search);
  const mode=q.get('antitile');
  if (!['0','1','2'].includes(mode) && q.get('lab') !== '1') return null;
  return window.__labAT || (window.__labAT = {
    uniform: { value: ['0','1','2'].includes(mode) ? Number(mode) : 1 }, raw: {value:0},
    set(on) { this.uniform.value = on ? 1 : 0; this.refresh?.(); },
    mode(n) { if ([0,1,2].includes(n)) this.uniform.value=n; this.refresh?.(); },
    installed: [], hooks: [], errors: [], skipped: []
  });
}
function labATInstall(mat) {
  const state=labATState();
  if (!state) return false;
  let why='';
  if (!mat) why='material missing';
  else if (!renderer.capabilities.isWebGL2) why='WebGL2 unavailable';
  else if (mat.transparent || mat.flatShading || mat.side === THREE.DoubleSide || mat.alphaTest > 0 || mat.normalMapType !== THREE.TangentSpaceNormalMap) why='unsupported material type';
  else if (![mat.map,mat.normalMap,mat.roughnessMap].every(t=>t && t.wrapS===THREE.RepeatWrapping && t.wrapT===THREE.RepeatWrapping)) why='missing or non-repeating texture map';
  if (why) {
    const msg=(mat?.name || 'plaster')+': '+why;
    if(!state.skipped.includes(msg)) state.skipped.push(msg);
    state.refresh?.();
    return false;
  }
  if (mat.userData.labAT) return true;
  mat.userData.labAT = true;
  const compile = mat.onBeforeCompile, key = mat.customProgramCacheKey;
  mat.onBeforeCompile = function(sh, r) {
    compile.call(this, sh, r);
    try {
      const fs = labATPatchShader(sh.fragmentShader, THREE.ShaderChunk);
      sh.uniforms.uLabAT = state.uniform;
      sh.uniforms.uLabRaw = state.raw;
      sh.uniforms.uLabTile = {value:mat.userData.tile || 1};
      if (!state.hooks.includes(mat.name)) state.hooks.push(mat.name);
      state.refresh?.();
      sh.fragmentShader = LAB_AT_GLSL + fs;
    } catch (e) {
      console.error(e); state.errors.push(String(e)); state.refresh?.();
      // Fail closed to the original shader, not a partially patched shader.
    }
  };
  mat.customProgramCacheKey = function() { return key.call(this) + ':labAT2'; };
  mat.needsUpdate = true;
  if (!state.installed.includes(mat.name)) state.installed.push(mat.name);
  if (typeof document !== 'undefined' && new URLSearchParams(window.location.search).get('lab') === '1') labATPanel(state);
  state.refresh?.();
  return true;
}

// Experiment 02: reversible filtering of existing Santorini texture objects, no shader or geometry edits.
// Only explicit lab UI actions change settings; originals live in a WeakMap (no retained place textures).
function labFilterTargets(mats, three) {
  const result=new Set();
  for (const name of ['stPave','stCaveFloor','stPlas','stPlasShell']) {
    const m=mats[name]; if(!m) continue;
    for(const key of ['map','normalMap','roughnessMap']) {
      const t=m[key];
      if(t && t.isTexture && t.minFilter===three.LinearMipmapLinearFilter &&
         t.generateMipmaps && t.wrapS===three.RepeatWrapping && t.wrapT===three.RepeatWrapping) result.add(t);
    }
  }
  return [...result];
}
function labFilterApply(textures, originals, requested, max) {
  const cap=Math.max(1,Math.floor(max||1));
  let changed=0;
  const levels=new Set();
  for(const t of textures) {
    if(!originals.has(t)) originals.set(t,t.anisotropy);
    const level=requested==='original'?originals.get(t):Math.min(cap,requested==='max'?cap:Number(requested));
    if(!Number.isFinite(level)||level<1) continue;
    if(t.anisotropy!==level){t.anisotropy=level;t.needsUpdate=true;changed++;}
    levels.add(level);
  }
  return {count:textures.length,changed,levels:[...levels].sort((a,b)=>a-b),cap};
}
function labFilterSelect(state,mode) {
  if(!['original','1','4','max'].includes(mode)) return false;
  if(typeof XR!=='undefined' && XR.on) return false;
  if(typeof renderer==='undefined'||!renderer||typeof MATS==='undefined') return false;
  const targets=labFilterTargets(MATS,THREE);
  if(!targets.length) return false;
  state.filterOriginals=state.filterOriginals||new WeakMap();
  state.filterInfo=labFilterApply(targets,state.filterOriginals,mode,renderer.capabilities.getMaxAnisotropy());
  state.filterMode=mode;
  state.filterChangedAt=performance.now();
  state.refresh?.();
  return true;
}

// Phone/desktop lab controls. Nothing is attached on ordinary launches or in the XR renderer.
function labATPanel(state) {
  if (document.getElementById('places-lab-panel')) return;
  const p=document.createElement('div'); p.id='places-lab-panel';
  p.style.cssText='position:fixed;z-index:2147483000;top:calc(env(safe-area-inset-top,0px) + 12px);left:8px;max-width:calc(100vw - 16px);font:12px system-ui;color:#fff;background:rgba(14,26,35,.91);border:1px solid #718c94;border-radius:10px;padding:7px;box-shadow:0 3px 12px #0004';
  p.innerHTML='<button data-lab="expand" style="font-weight:bold">LAB 1.3</button><div data-lab="body"><div style="margin:5px 0">Same-view material comparison</div><div style="display:flex;gap:4px;flex-wrap:wrap"><button data-mode="0">A Original</button><button data-mode="1">B Anti-tile</button><button data-mode="2">C World</button></div><div style="display:flex;gap:4px;margin-top:5px"><button data-lab="raw">Raw colour</button><button data-lab="measure">Measure 8s</button></div><div style="margin-top:8px;border-top:1px solid #55717a;padding-top:6px">Texture filtering · floor + plaster</div><div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px"><button data-filter="original">Default</button><button data-filter="1">1×</button><button data-filter="4">4×</button><button data-filter="max">Max</button></div><div data-lab="filterinfo" style="max-width:270px;margin-top:4px"></div><div data-lab="status" style="margin-top:5px;max-width:270px;overflow-wrap:anywhere"></div><div data-lab="result" style="max-width:270px;margin-top:3px"></div></div>';
  for(const b of p.querySelectorAll('button')) b.style.cssText+=';background:#294653;color:white;border:1px solid #78949b;border-radius:5px;padding:8px 7px;font:600 12px system-ui;touch-action:manipulation';
  for(const e of ['pointerdown','pointerup','touchstart','touchmove','touchend','wheel']) p.addEventListener(e,ev=>ev.stopPropagation(),{passive:true});
  const body=p.querySelector('[data-lab=body]'), status=p.querySelector('[data-lab=status]'), result=p.querySelector('[data-lab=result]'), measure=p.querySelector('[data-lab=measure]'), raw=p.querySelector('[data-lab=raw]');
  let run=0; state.filterMode=state.filterMode||'original';
  state.refresh=()=>{
    for(const b of p.querySelectorAll('[data-mode]')) {const active=+b.dataset.mode===state.uniform.value;b.style.background=active?'#00877e':'#294653';b.setAttribute('aria-pressed',String(active));}
    raw.style.background=state.raw.value?'#00877e':'#294653'; raw.setAttribute('aria-pressed',String(!!state.raw.value));
    status.textContent=state.errors.length?'Shader patch error: '+state.errors[0]:state.hooks.length?'Shader hooks: '+state.hooks.join(', '):state.skipped.length?'Not active: '+state.skipped.join('; '):state.installed.length?'Waiting for shader compilation…':'Waiting for Santorini plaster materials…';
    const ready=state.installed.length>0 && !state.errors.length;
    for(const b of p.querySelectorAll('[data-mode]')) b.disabled=!ready;
    raw.disabled=!ready;
    for(const b of p.querySelectorAll('[data-filter]')) {const active=b.dataset.filter===state.filterMode;b.style.background=active?'#00877e':'#294653';b.setAttribute('aria-pressed',String(active));}
    const fi=state.filterInfo; p.querySelector('[data-lab=filterinfo]').textContent=fi?fi.count+' maps • '+fi.levels.join('/')+'× applied • device max '+fi.cap+'×':'Default sampler settings unchanged';
  };
  function stop(){run++;measure.disabled=false;}
  for(const b of p.querySelectorAll('[data-mode]')) b.onclick=()=>{stop();result.textContent='';state.mode(+b.dataset.mode);};
  for(const b of p.querySelectorAll('[data-filter]')) b.onclick=()=>{stop();result.textContent='';if(!labFilterSelect(state,b.dataset.filter))result.textContent='Filtering unavailable: load Santorini on phone/desktop first.';else result.textContent='Filtering updated. Let textures settle before measuring.';};
  raw.onclick=()=>{stop();result.textContent='';state.raw.value=1-state.raw.value;state.refresh();};
  p.querySelector('[data-lab=expand]').onclick=()=>{body.hidden=!body.hidden;};
  measure.onclick=()=>{
    if(document.hidden || (typeof XR!=='undefined' && XR.on)){result.textContent='Phone/desktop only; not an XR benchmark.';return;}
    if(state.filterChangedAt && performance.now()-state.filterChangedAt<1500){result.textContent='Textures settling; measure again after warm-up.';return;}
    const id=++run, intervals=[];let start=null,last=null;measure.disabled=true;result.textContent='Measuring… keep the view still.';
    function frame(t){
      if(id!==run)return;
      if(document.hidden || (typeof XR!=='undefined'&&XR.on)){stop();result.textContent='Measurement cancelled.';return;}
      if(start===null){start=t;last=t;}
      else {intervals.push(t-last);last=t;}
      if(t-start<8000){requestAnimationFrame(frame);return;}
      measure.disabled=false;
      const sorted=intervals.slice().sort((a,b)=>a-b), q=f=>sorted[Math.min(sorted.length-1,Math.floor(f*(sorted.length-1)))], avg=intervals.reduce((a,b)=>a+b,0)/intervals.length;
      result.textContent='A/B/C '+['A','B','C'][state.uniform.value]+(state.raw.value?' raw':' lit')+' / filter '+(state.filterMode||'original')+': '+(1000/avg).toFixed(1)+' FPS • median '+q(.5).toFixed(1)+' ms • p95 '+q(.95).toFixed(1)+' ms (browser frame intervals, not GPU time)';
    }
    requestAnimationFrame(frame);
  };
  document.body.appendChild(p);state.refresh();
}

// Mount the diagnostic independently of shader eligibility, so failures are visible.
function labATBootPanel() {
  if (new URLSearchParams(window.location.search).get('lab')!=='1') return;
  const state=labATState();
  if(state) labATPanel(state);
}
if (typeof document!=='undefined' && new URLSearchParams(window.location.search).get('lab')==='1') {
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',labATBootPanel,{once:true});
  else labATBootPanel();
}
