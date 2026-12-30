// ===================== 09 TERRAIN, SEA, SHORE =====================
const GLSL_SWASH = `
const float SWT=7.5;
float swPh(float x,float t){return fract(t/SWT-x*0.0035+0.08*sin(x*0.05));}
float swSh(float ph){return ph<0.3?sin(ph/0.3*1.5708):pow(1.0-(ph-0.3)/0.7,1.6);}
float swAmp(float x){return 0.85+0.15*sin(x*0.13+1.0);}
float swashLevel(float x,float t){return -0.06+0.40*swAmp(x)*swSh(swPh(x,t));}
float swashMax(float x){return -0.06+0.40*swAmp(x);}
float pathXg(float z){return 3.7-3.2*smoothstep(8.0,40.0,z)+1.1*sin(z*0.11)*smoothstep(8.0,16.0,z)*(1.0-smoothstep(34.0,42.0,z));}
`;
const SWT = 7.5;
function swPhJS(x, t) { return fract(t / SWT - x * 0.0035 + 0.08 * Math.sin(x * 0.05)); }
const GLSL_FOOT = `
float fpOne(vec2 q){float e=length(vec2(q.x/0.05,q.y/0.12));float h=length(vec2(q.x/0.042,(q.y+0.085)/0.05));return smoothstep(1.0,0.5,min(e,h));}
float fpA(vec2 p){ if(p.y<-22.5||p.y>-5.2||abs(p.x-0.4)>1.2) return 0.0; float k=floor(p.y/0.7+0.5); float zc=k*0.7; float sd=mod(k,2.0)*2.0-1.0; float xc=0.6*sin(zc*0.35)+0.4+sd*0.11; return fpOne(vec2(p.x-xc,p.y-zc))*(0.5+0.5*h21(vec2(k,3.0))); }
float fpB(vec2 p){ if(p.x<-62.0||p.x>-4.0) return 0.0; float k=floor(p.x/0.72+0.5); float xc=k*0.72; float sd=mod(k,2.0)*2.0-1.0; float zc=-24.0-0.0036*xc*xc+7.0+0.8*sin(xc*0.08)+sd*0.11; if(abs(p.y-zc)>0.5) return 0.0; return fpOne(vec2(p.y-zc,p.x-xc))*(0.5+0.5*h21(vec2(k,7.0))); }
float footprints(vec2 p){return max(fpA(p),fpB(p));}
vec2 footGrad(vec2 p){ float e=0.02; return vec2(footprints(p+vec2(e,0.0))-footprints(p-vec2(e,0.0)),footprints(p+vec2(0.0,e))-footprints(p-vec2(0.0,e)))/(2.0*e)*0.02; }
`;
function gridAxis(lo, hi, dlo, dhi, step, grow) {
  const a = []; const n = Math.round((dhi - dlo) / step); for (let i = 0; i <= n; i++) a.push(dlo + i * step);
  let s = step, v = dlo; while (v > lo) { s *= grow; v -= s; a.unshift(Math.max(v, lo)); }
  s = step; v = dhi; while (v < hi) { s *= grow; v += s; a.push(Math.min(v, hi)); }
  return a;
}
function buildTerrain() {
  const xs = gridAxis(-1600, 1600, HC.x0, HC.x0 + (HC.nx - 1) * HC.step, HC.step, 1.18), zs = gridAxis(-2600, 1000, HC.z0, HC.z0 + (HC.nz - 1) * HC.step, HC.step, 1.18);
  const i0 = xs.indexOf(HC.x0), j0 = zs.indexOf(HC.z0), NX = xs.length, NZ = zs.length;
  const pos = new Float32Array(NX * NZ * 3), uv = new Float32Array(NX * NZ * 2), H = new Float32Array(NX * NZ);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i, x = xs[i], z = zs[j]; const ii = i - i0, jj = j - j0;
    const h = (ii >= 0 && ii < HC.nx && jj >= 0 && jj < HC.nz) ? HC.h[jj * HC.nx + ii] : rawTerrain(x, z);
    H[k] = h; pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; uv[k * 2] = x; uv[k * 2 + 1] = z;
  }
  const idx = [];
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) {
    const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1;
    if (H[a] < -7 && H[b] < -7 && H[c] < -7 && H[d] < -7) continue;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(NX * NZ > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1)); g.computeVertexNormals();
  const nr = g.attributes.normal, sp = new Float32Array(NX * NZ * 3), cl = new Float32Array(NX * NZ * 3);
  for (let k = 0; k < NX * NZ; k++) {
    const x = pos[k * 3], z = pos[k * 3 + 2], h = H[k], s = coastS(x, z), ax = Math.abs(x);
    const wb = (1 - sstep(58, 96, ax)) * sstep(-95, -58, z), ny = nr.getY(k);
    let sand = wb * (1 - sstep(24, 34, s)), rock = sstep(0.84, 0.66, ny);
    if (h < 0.4) { sand = Math.max(sand, wb > 0.4 ? 1 : 0.4); }
    rock = Math.max(rock, (1 - wb) * sstep(-8, -1, s) * (1 - sstep(4, 9, s)) * 0.9);
    const dv = Math.hypot(x - VILLAGE.x, z - VILLAGE.z); if (dv < 19) sand = Math.max(sand, 0.7 * (1 - sstep(14, 19, dv)));
    rock = Math.min(rock, 1 - sand * 0.6);
    const grass = Math.max(0, 1 - sand - rock);
    sp[k * 3] = sand; sp[k * 3 + 1] = grass; sp[k * 3 + 2] = rock;
    const far = sstep(80, 180, Math.hypot(x, z)), hill = sstep(4, 20, h) * (1 - sand);
    const PY = typeof PYT !== 'undefined' && PYT && PYT.ok && TEX.pyCanopy;
    const t = PY ? lerp(1, 0.86, Math.max(far, hill) * 0.9) : lerp(1, 0.5, Math.max(far, hill) * 0.9); cl[k * 3] = t * (1 - (PY ? 0.04 : 0.15) * hill); cl[k * 3 + 1] = t; cl[k * 3 + 2] = t * (1 - (PY ? 0.06 : 0.25) * hill);
  }
  g.setAttribute('aSplat', new THREE.BufferAttribute(sp, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3));
  const mat = new THREE.MeshStandardMaterial({ map: TEX.sand.map, normalMap: TEX.sand.normal, roughnessMap: TEX.sand.rough, vertexColors: true, roughness: 1 });
  mat.name = 'terrain'; mat.extensions = { derivatives: true };
  patchStd(mat, {
    key: 'terr', noWet: true,
    extraUniforms: { tGround: { value: TEX.ground.map }, tGroundN: { value: TEX.ground.normal }, tRock: { value: TEX.rock.map }, tRockN: { value: TEX.rock.normal }, tStones: { value: TEX.phStones ? TEX.phStones.map : TEX.ground.map }, uStones: { value: TEX.phStones ? 1 : 0 },
      tCliff: { value: TEX.pyCliff ? TEX.pyCliff.map : TEX.rock.map }, tShoreR: { value: TEX.pyShore ? TEX.pyShore.map : TEX.rock.map }, tCanopy: { value: TEX.pyCanopy ? TEX.pyCanopy.map : TEX.ground.map }, uPy: { value: TEX.pyCanopy ? 1 : 0 } },
    vertPars: 'attribute vec3 aSplat; varying vec3 vSplat;\n', vertMain: 'vSplat=aSplat;',
    fragPars: 'varying vec3 vSplat; uniform sampler2D tGround,tGroundN,tRock,tRockN,tStones,tCliff,tShoreR,tCanopy; uniform float uStones,uPy;\n' + GLSL_NOISE + GLSL_SWASH + GLSL_FOOT +
      // triplanar for the cliffs: the terrain's own UVs are a top-down projection, which smears any steep face into streaks
      'vec3 pyTri(sampler2D t, vec3 p, vec3 n, float s){ vec3 w = pow(abs(n), vec3(4.0)); w /= (w.x + w.y + w.z); return mapTexelToLinear(texture2D(t, p.zy * s)).rgb * w.x + mapTexelToLinear(texture2D(t, p.xz * s + 0.37)).rgb * w.y + mapTexelToLinear(texture2D(t, p.xy * s + 0.71)).rgb * w.z; }\n',
    mapFrag: `vec3 sp=vSplat/max(vSplat.x+vSplat.y+vSplat.z,0.001);
float pth=0.0; if(vWPos.z>6.0&&vWPos.z<46.0) pth=(1.0-smoothstep(0.7,1.6,abs(vWPos.x-pathXg(vWPos.z))))*0.9;
sp=mix(sp,vec3(1.0,0.0,0.0),pth);
vec3 cS=mapTexelToLinear(texture2D(map,vUv*0.5)).rgb*mix(0.88,1.08,vn(vUv*0.06));
if(uLite<0.5) cS=mix(cS,mapTexelToLinear(texture2D(map,vUv*0.137+0.31)).rgb,0.3);   // v84: one sand read in the headset
vec3 cG=mapTexelToLinear(texture2D(tGround,vUv*0.333)).rgb;
vec3 cR=mapTexelToLinear(texture2D(tRock,vUv*0.2)).rgb;
// Ollie's photos (v31): granite on steep ground, barnacled rock along the waterline, rainforest canopy over the hills
// (v31b) every texture is fetched unconditionally: a fetch inside a per-pixel branch has undefined mip derivatives at
// the branch edge, and on the Quest/Android GPUs that sparkled along the grass/forest band as the head moved
if(uPy>0.5){ vec3 wN=normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float hk=smoothstep(2.5,11.0,vWPos.y)*(1.0-sp.x);
  vec3 cC=mapTexelToLinear(texture2D(tCanopy,vWPos.xz/62.0)).rgb; if(uLite<0.5){ vec2 q=mat2(0.8,0.6,-0.6,0.8)*vWPos.xz/171.0; cC=mix(cC,mapTexelToLinear(texture2D(tCanopy,q+0.5)).rgb,0.4); } cC*=vec3(0.78,0.84,0.74); cG=mix(cG,cC,hk);
  // bare granite only where the ground is really steep; forest climbs everything else, as on the real hills
  float shK=1.0-smoothstep(0.8,3.2,vWPos.y); vec3 cK=pyTri(tCliff,vWPos,wN,1.0/9.5)*vec3(1.02,1.0,0.97); if(uLite<0.5) cK=mix(cK,pyTri(tShoreR,vWPos,wN,1.0/3.6),shK); else cK=mix(cK,cK*vec3(0.62,0.6,0.55),shK);   // v84: the shore rock's own tile only off the headset
  cR=mix(cK,cC,hk*smoothstep(0.4,0.66,wN.y+0.12*(vn(vWPos.xz*0.05)-0.5))*(1.0-shK)); }
vec3 tc=cS*sp.x+cG*sp.y+cR*sp.z;
tc=mix(tc,tc*vec3(0.9,0.86,0.8),pth*0.6*(1.0-uStones));
if(uStones>0.5) tc=mix(tc,mapTexelToLinear(texture2D(tStones,vWPos.xz*0.9)).rgb,smoothstep(0.25,0.75,pth));
float yy=vWPos.y, sMax=swashMax(vWPos.x), cur=swashLevel(vWPos.x,uTime);
float bwt=1.0-smoothstep(70.0,90.0,abs(vWPos.x));
float wetB=(1.0-smoothstep(sMax-0.02,sMax+0.16,yy))*bwt;
float fresh=(1.0-smoothstep(cur-0.01,cur+0.22,yy))*bwt;
float rockWet=(1.0-smoothstep(0.1,0.7,yy))*sp.z;
float tWet=max(max(wetB*0.75,fresh)*sp.x,rockWet*0.8);
tc*=mix(1.0,0.6,max(wetB*sp.x,rockWet*0.6));
float uw=1.0-smoothstep(-0.3,0.03,yy);
tc=mix(tc,tc*vec3(0.6,0.85,0.83),uw);
float cau=0.0; if(uw>0.001) cau=pow(abs(sin(vn(vWPos.xz*1.3+uTime*0.3)*6.0+vn(vWPos.xz*2.1-uTime*0.25)*5.0)),6.0);
tc+=uw*cau*0.3*exp(max(yy,-8.0)*0.3)*dot(uSunCol,vec3(0.3))*0.5;
float wrk=0.0; if(bwt*sp.x>0.001) wrk=(1.0-smoothstep(0.0,0.1,abs(yy-sMax-0.12+0.05*(vn(vWPos.xz*0.15)-0.5))))*smoothstep(0.4,0.65,vn(vWPos.xz*vec2(1.6,3.0)))*(0.55+0.45*vn(vWPos.xz*14.0))*bwt*sp.x;
tc=mix(tc,vec3(0.11,0.085,0.05),clamp(wrk*1.1,0.0,0.85));
{ vec2 cq=vWPos.xz*1.6; vec2 cid=floor(cq); vec2 cp=vec2(h21(cid),h21(cid+7.3))*0.8+0.1; float hole=step(0.93,h21(cid+3.1))*(1.0-smoothstep(0.012,0.024,length(fract(cq)-cp)/1.6))*(1.0-smoothstep(sMax+0.2,sMax+0.9,yy))*smoothstep(sMax-0.02,sMax+0.05,yy)*bwt*sp.x; tc*=1.0-0.75*hole; }
float fpv=footprints(vWPos.xz)*(1.0-wetB);
tc*=1.0-0.1*fpv;
diffuseColor.rgb*=tc;`,
    roughFrag: `float roughnessFactor=mix(mix(0.93,0.9,sp.y),0.82,sp.z);
roughnessFactor=mix(roughnessFactor,0.28,tWet);
{ float wetK=uWet*(1.0-covK); diffuseColor.rgb*=1.0-0.3*wetK; roughnessFactor=mix(roughnessFactor,roughnessFactor*0.3+0.05,wetK); }`,
    normalFrag: `vec3 nS=texture2D(normalMap,vUv*0.5).xyz*2.0-1.0; vec3 nG=texture2D(tGroundN,vUv*0.333).xyz*2.0-1.0; vec3 nR=texture2D(tRockN,vUv*0.2).xyz*2.0-1.0;
vec3 mapN=normalize(nS*sp.x*mix(1.0,0.3,tWet)+nG*sp.y+nR*sp.z+vec3(0.0,0.0,0.4));
mapN.xy+=footGrad(vWPos.xz)*(1.0-wetB);`
  });
  const mesh = new THREE.Mesh(g, mat); mesh.receiveShadow = true; mesh.castShadow = false; mesh.name = 'terrain'; scene.add(mesh);
  STATS.tris += idx.length / 3; STATS.draws++; TERRAIN.mesh = mesh;
}
const TERRAIN = {};
const WATER = {};
// v31: barnacled boulders along the rocky coast either side of the beach (Ollie's shore-rock photo), half sunk into the
// sand and water, so the headlands meet the sea with rocks instead of a smooth slope
function buildShoreRocks() {
  if (typeof PYT === 'undefined' || !PYT.ok || !TEX.pyShore) return;
  const M = MATS.pyShoreRock || stdMat('pyShoreRock', { map: TEX.pyShore.map, normalMap: TEX.pyShore.normal, roughnessMap: TEX.pyShore.rough, roughness: 1, tile: 1 }, { noWet: true, key: 'pysr' });
  RNG = mulberry32(4242); const geos = [0, 1, 2, 3].map(k => { const g = lumpy(new THREE.IcosahedronGeometry(1, 2), 0.28, 1.8, 50 + k); g.scale(1, 0.62, 0.9); g.computeVertexNormals(); return g; }), geosF = [0, 1, 2, 3].map(k => { const g = lumpy(new THREE.IcosahedronGeometry(1, 1), 0.28, 1.8, 50 + k); g.scale(1, 0.62, 0.9); g.computeVertexNormals(); return g; });   // v84: a coarser rock past 150 m
  let n = 0; const placed = [];
  for (let z = -620; z < 40; z += 3.5) for (let x = -520; x < 520; x += 3.5) {
    const jx = x + rnd(-1.5, 1.5), jz = z + rnd(-1.5, 1.5), s = coastS(jx, jz); if (s < -4 || s > 2.5) continue;
    const wb = (1 - sstep(58, 96, Math.abs(jx))) * sstep(-95, -58, jz); if (wb > 0.05) continue;     // not on the beach in front of the bar
    if (Math.hypot(jx, jz) < 70 || rnd() > 0.5) continue; if (placed.some(p => Math.hypot(p[0] - jx, p[1] - jz) < 2.2)) continue;
    const r = rnd(0.9, 2.6) * (s > 0 ? 1.2 : 1), h = rawTerrain(jx, jz); placed.push([jx, jz]);
    SB.add((Math.hypot(jx, jz) > 150 ? geosF : geos)[n % 4].clone(), M, mtx(jx, Math.max(h, -1.2) - r * 0.18, jz, rnd(-0.3, 0.3), rnd(TAU), rnd(-0.3, 0.3)).multiply(new THREE.Matrix4().makeScale(r * rnd(0.8, 1.3), r, r * rnd(0.8, 1.2)))); n++;
    if (n > 420) break; }
  TERRAIN.shoreRocks = n;
}
function buildDepthTex() {
  const W = 256, Hh = 256, x0 = -420, z0 = -560, x1 = 420, z1 = 40, d = new Uint8Array(W * Hh * 4);
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { const x = x0 + (i + 0.5) / W * (x1 - x0), z = z0 + (j + 0.5) / Hh * (z1 - z0); const h = terrainH(x, z), k = (j * W + i) * 4; d[k] = clamp(-h / 20, 0, 1) * 255; d[k + 3] = 255; }
  WATER.depth = dtex(d, W, Hh, { clamp: true, nomip: true }); WATER.depthRect = new THREE.Vector4(x0, z0, 1 / (x1 - x0), 1 / (z1 - z0));
  { const W2 = 640, H2 = 320, a0 = -130, b0 = -130, a1 = 130, b1 = 0, d2 = new Uint8Array(W2 * H2 * 4);
    // a fine map of the shallows near the bar on top of the coarse one (3 m texels in 8 cm steps drew the foam line as
    // blocky diamonds), stored as sqrt(depth / 20 m) so the waterline gets ~7 mm steps and bilinear filtering stays smooth
    for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { const x = a0 + (i + 0.5) / W2 * (a1 - a0), z = b0 + (j + 0.5) / H2 * (b1 - b0), k = (j * W2 + i) * 4; d2[k] = Math.round(Math.sqrt(clamp(-terrainH(x, z) / 20, 0, 1)) * 255); d2[k + 3] = 255; }
    WATER.depthN = dtex(d2, W2, H2, { clamp: true, nomip: true }); WATER.depthRectN = new THREE.Vector4(a0, b0, 1 / (a1 - a0), 1 / (b1 - b0)); }
  const N = 512, hz = new Uint8Array(N * 4), V = [0, 2, -40];
  for (let i = 0; i < N; i++) {
    const az = (i + 0.5) / N * TAU - PI, dx = Math.sin(az), dz = -Math.cos(az); let best = -1, bd = 3000;
    for (let dd = 15; dd < 3200; dd += dd * 0.035 + 2) { const x = V[0] + dx * dd, z = V[2] + dz * dd, h = rawTerrain(x, z); const e = Math.atan2(h + (h > 2 ? 9 : 0) - V[1], dd); if (e > best) { best = e; bd = dd; } }
    hz[i * 4] = clamp(best / 0.3, 0, 1) * 255; hz[i * 4 + 1] = clamp(bd / 3000, 0, 1) * 255; hz[i * 4 + 3] = 255;
  }
  WATER.hor = dtex(hz, N, 1, { nomip: true });
}
function waveGLSL() { return `
float shoreD(vec2 p){float k=0.0072*p.x;return ((-24.0-0.0036*p.x*p.x)-p.y)/sqrt(1.0+k*k);}
float waveH(vec2 p,float t,out float crest){
  float sw=0.045*sin(dot(p,vec2(0.05,0.11))+t*0.9)+0.03*sin(dot(p,vec2(-0.09,0.04))+t*1.3)+0.018*sin(dot(p,vec2(0.17,0.13))-t*1.7);
  crest=0.0; float ds=shoreD(p); float bw=1.0-smoothstep(68.0,92.0,abs(p.x));
  sw*=mix(1.0,smoothstep(1.0,20.0,ds),bw);
  if(bw>0.0&&ds>-1.0&&ds<60.0){ float w=fract(t/SWT-p.x*0.0035+0.08*sin(p.x*0.05)+ds/(2.2*SWT)); float q=w>0.5?w-1.0:w; float pr=q<0.0?exp(-q*q*160.0):exp(-q*q*35.0); float A=0.16*smoothstep(55.0,10.0,ds)*smoothstep(-0.5,3.0,ds)*bw; crest=pr*smoothstep(55.0,8.0,ds)*smoothstep(-0.5,2.0,ds)*bw; sw+=A*pr; }
  return sw;
}`; }
function buildSea() {
  buildDepthTex();
  const xs = gridAxis(-4200, 4200, -100, 100, 1.5, 1.14), zs = gridAxis(-4500, 12, -96, -12, 1.5, 1.12);
  const NX = xs.length, NZ = zs.length, pos = new Float32Array(NX * NZ * 3), idx = [];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; pos[k * 3] = xs[i]; pos[k * 3 + 1] = 0; pos[k * 3 + 2] = zs[j]; }
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i; idx.push(a, a + NX, a + 1, a + 1, a + NX, a + NX + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
  const LP = [], LC = []; for (let i = 0; i < 16; i++) { LP.push(new THREE.Vector4(0, -100, 0, 300)); LC.push(new THREE.Vector3()); }
  WATER.uni = Object.assign({}, SHU, { tN: { value: TEX.waterN }, tDepth: { value: WATER.depth }, tDepthN: { value: WATER.depthN }, uDepthRectN: { value: WATER.depthRectN }, tHor: { value: WATER.hor }, uDepthRect: { value: WATER.depthRect }, uLP: { value: LP }, uLC: { value: LC }, uNL: { value: 0 } });
  const mat = new THREE.ShaderMaterial({
    uniforms: WATER.uni, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'uniform float uTime; varying vec3 vW; varying float vCrest;\nconst float SWT=7.5;\n' + waveGLSL() + '\nvoid main(){ vec4 wp=modelMatrix*vec4(position,1.0); float cr; wp.y+=waveH(wp.xz,uTime,cr); vW=wp.xyz; vCrest=cr; gl_Position=projectionMatrix*viewMatrix*wp; }',
    extensions: { derivatives: true },
    fragmentShader: 'uniform float uTime; uniform float uSoft; uniform vec3 uHazeCol,uHazeSun,uAmbCol; uniform float uHazeDen,uHazeSunAmt,uRain;\nuniform sampler2D tN,tDepth,tDepthN,tHor; uniform vec4 uDepthRect,uDepthRectN; uniform vec4 uLP[16]; uniform vec3 uLC[16]; uniform int uNL;\nvarying vec3 vW; varying float vCrest;\nconst float SWT=7.5;\n' + GLSL_NOISE + GLSL_SKY + GLSL_SKYR + GLSL_SPECAA + GLSL_DITHER + waveGLSL() + `
void main(){
  vec2 p=vW.xz; float t=uTime; float cr;
  float e=0.15; float h0=waveH(p,t,cr); float hx=waveH(p+vec2(e,0.0),t,cr); float hz=waveH(p+vec2(0.0,e),t,cr);
  vec3 N=normalize(vec3(-(hx-h0)/e,1.0,-(hz-h0)/e));
  vec3 V=vW-cameraPosition; float dist=length(V); V/=dist;
  float fw=length(fwidth(p))*uSoft; float detail=1.0/(1.0+dist*0.015)*(1.0-smoothstep(0.08,0.5,fw));
  vec3 n1=texture2D(tN,p/7.0+vec2(t*0.012,t*0.008)).xzy*2.0-1.0; vec3 n2=texture2D(tN,p/2.7-vec2(t*0.02,-t*0.015)).xzy*2.0-1.0;
  N=normalize(N+vec3(n1.x+n2.x,0.0,n1.z+n2.z)*0.30*detail);
  if(uRain>0.01){ vec2 c=p*1.6; vec2 id=floor(c); vec2 f=fract(c)-0.5; float hh=h21(id); float ph=fract(t*0.9+hh); vec2 off=vec2(h21(id+1.7),h21(id+3.1))*0.5-0.25; float r=length(f-off); float ring=sin((r-ph*0.45)*70.0)*exp(-abs(r-ph*0.45)*30.0)*(1.0-ph); vec2 dir=(f-off)/max(r,1e-3); N=normalize(N+vec3(dir.x,0.0,dir.y)*ring*0.6*uRain*detail); }
  float sv=specVar(N)*uSoft;
  vec3 R=reflect(V,N); R.y=abs(R.y)+0.002; R=normalize(R);
  float cosI=max(dot(-V,N),0.0); float F=0.02+0.98*pow(clamp(1.0-cosI,0.0,1.0),5.0);
  vec3 refl=skyR(R);
  float az=atan(R.x,-R.z+(R.z<=0.0?1e-4:-1e-4))/6.28318+0.5; vec4 hz4=texture2D(tHor,vec2(az,0.5)); float hel=hz4.r*0.3; float relv=asin(clamp(R.y,-1.0,1.0));
  float hd=hz4.g*3000.0; vec3 hc=vec3(0.03,0.055,0.03)*(uAmbCol*1.6+uSunCol*max(uSunDir.y,0.0)*0.35); hc=mix(hc,uHazeCol,1.0-exp(-hd*uHazeDen));
  refl=mix(refl,hc,smoothstep(hel+0.004,hel-0.006,relv));
  float sg=max(dot(R,uSunDir),0.0); refl+=uSunCol*(powAA(sg,1400.0,sv*4.0)*22.0+powAA(sg,120.0,sv)*0.3*(0.25+uSetF))*smoothstep(-0.02,0.02,uSunDir.y)*(1.0-uCloud*0.7);
  { vec3 sh=normalize(vec3(uSunDir.x,0.0,uSunDir.z)); vec3 rh=normalize(vec3(R.x,0.0,R.z)); float azd=acos(clamp(dot(rh,sh),-1.0,1.0)); float eld=asin(clamp(R.y,-1.0,1.0))-asin(clamp(uSunDir.y,-1.0,1.0));
    float low=smoothstep(0.3,0.0,uSunDir.y)*smoothstep(-0.02,0.01,uSunDir.y); refl+=uSunCol*exp(-azd*azd/0.0025-eld*eld/0.04)*low*1.3*(1.0-uCloud*0.6); }
  { vec3 mh=normalize(vec3(uMoonDir.x,0.0,uMoonDir.z)+vec3(1e-5)); vec3 rh2=normalize(vec3(R.x,0.0,R.z)+vec3(1e-5)); float azm=acos(clamp(dot(rh2,mh),-1.0,1.0)); float elm=asin(clamp(R.y,-1.0,1.0))-asin(clamp(uMoonDir.y,-1.0,1.0)); refl+=vec3(0.75,0.8,0.95)*exp(-azm*azm/0.003-elm*elm/0.05)*uNightF*0.6*(1.0-uCloud*0.7)*step(0.0,uMoonDir.y); }
  vec3 lsum=vec3(0.0); for(int i=0;i<16;i++){ if(i>=uNL) break; vec3 L=uLP[i].xyz-vW; float ld=length(L); L/=ld; float s=powAA(max(dot(R,L),0.0),uLP[i].w,sv); lsum+=uLC[i]*s*(30.0/(10.0+ld)); }
  refl+=lsum;
  vec2 duv=(p-uDepthRect.xy)*uDepthRect.zw; float depth=(duv.x>0.0&&duv.x<1.0&&duv.y>0.0&&duv.y<1.0)?texture2D(tDepth,duv).r*20.0:20.0;
  vec2 nuv=(p-uDepthRectN.xy)*uDepthRectN.zw; if(nuv.x>0.002&&nuv.x<0.998&&nuv.y>0.002&&nuv.y<0.998){ float dq=texture2D(tDepthN,nuv).r; depth=dq*dq*20.0; }
  depth=max(depth+vW.y,0.0);
  vec3 lightC=uSunCol*max(uSunDir.y,0.0)*0.55+uAmbCol*0.9;
  vec3 body=mix(vec3(0.05,0.42,0.40),vec3(0.012,0.075,0.16),smoothstep(0.5,9.0,depth))*lightC;
  float T=exp(-depth*0.38);
  float fn=vn(p*3.0+vec2(t*0.3,0.0))*0.6+mix(vn(p*7.0-t*0.2),0.5,smoothstep(0.05,0.2,fw))*0.4;
  float foam=smoothstep(0.55,0.95,vCrest)*smoothstep(0.35,0.75,fn);
  foam=max(foam*0.85,(1.0-smoothstep(0.0,0.14,depth))*smoothstep(0.5,0.85,fn)*0.6);
  vec3 foamC=vec3(0.9,0.93,0.93)*(uSunCol*max(uSunDir.y,0.0)*0.5+uAmbCol*0.9);
  float a=1.0-(1.0-F)*T;
  vec3 c=refl*F+body*(1.0-F)*(1.0-T);
  c=c*(1.0-foam)+foamC*foam; a=a*(1.0-foam)+foam;
  float hf=1.0-exp(-dist*uHazeDen); float sa=pow(max(dot(normalize(V.xz+vec2(1e-5)),normalize(uSunDir.xz+vec2(1e-5))),0.0),5.0)*uHazeSunAmt;
  c=mix(c,mix(uHazeCol,uHazeSun,sa),hf); a=mix(a,1.0,hf);
  gl_FragColor=vec4(c,a);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  gl_FragColor.rgb=ditherOut(gl_FragColor.rgb);
}`
  });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 1; m.name = 'sea'; m.userData.cutPad = 1.5; scene.add(m); WATER.mesh = m; STATS.draws++; STATS.tris += idx.length / 3;
}
// v67 (Ollie: waves and surf breaking on the shore, even gently): the sea's own wave train (waveH: 16.5 m apart, 2.2 m/s, in step with the
// swash) now breaks in the last few metres. A fine strip over the shallows, displaced with the same waveH, draws only white water: the crest's
// front face turning to foam from about 9 m out, a lacy trail spilling behind it, the glassy lip before it breaks; the swash takes over at the sand
function buildBreakers() {
  const pos = [], idx = [], NX = 281, NR = 44; for (let i = 0; i < NX; i++) { const x = -70 + i * 0.5; for (let r = 0; r <= NR; r++) { const ds = -0.8 + 15 * Math.pow(r / NR, 1.15); pos.push(x, 0, (-24 - 0.0036 * x * x) - ds); if (i < NX - 1 && r < NR) { const a = i * (NR + 1) + r; idx.push(a, a + 1, a + NR + 1, a + 1, a + NR + 2, a + NR + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({ uniforms: SHU, transparent: true, depthWrite: false, extensions: { derivatives: true },
    vertexShader: 'uniform float uTime; varying vec3 vW;\nconst float SWT=7.5;\n' + waveGLSL() + '\nvoid main(){ vec4 wp = modelMatrix * vec4(position, 1.0); float cr; wp.y += waveH(wp.xz, uTime, cr) + 0.025; vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: 'uniform float uTime; uniform float uSoft; uniform vec3 uSunCol, uSunDir, uAmbCol; varying vec3 vW;\nconst float SWT=7.5;\n' + GLSL_NOISE + waveGLSL() + GLSL_DITHER + `
void main(){
  vec2 p = vW.xz; float ds = shoreD(p), x = p.x, w = fract(uTime / SWT - x * 0.0035 + 0.08 * sin(x * 0.05) + ds / (2.2 * SWT)), q = w > 0.5 ? w - 1.0 : w;
  float fp = length(fwidth(p)) * uSoft, fq = fwidth(q) + 1e-4;
  float brk = smoothstep(9.5, 5.5, ds) * smoothstep(-0.6, 0.6, ds) * (1.0 - smoothstep(66.0, 72.0, abs(x)));
  float front = smoothstep(-0.075 - fq, -0.02, q) * (1.0 - smoothstep(-0.004, 0.012 + fq, q));
  float trail = smoothstep(-0.004, 0.02, q) * (1.0 - smoothstep(0.03, 0.2 + 0.05 * sin(x * 0.3), q));
  float fn = vn(p * vec2(1.6, 2.4) + vec2(0.0, uTime * 0.5)) * 0.6 + mix(vn(p * 6.0 + uTime * 0.3), 0.5, smoothstep(0.03, 0.12, fp)) * 0.4;
  float foam = brk * (front * (0.7 + 0.3 * fn) + trail * smoothstep(0.42, 0.78, fn + 0.35 * (1.0 - q / 0.2)) * 0.8);
  float lip = smoothstep(15.0, 8.0, ds) * (1.0 - brk) * smoothstep(-0.06, -0.01, q) * (1.0 - smoothstep(-0.01, 0.01, q)) * (1.0 - smoothstep(66.0, 72.0, abs(x)));
  vec3 lightC = uSunCol * max(uSunDir.y, 0.0) * 0.8 + uAmbCol * 1.2;
  vec3 c = mix(vec3(0.16, 0.62, 0.56) * lightC, vec3(0.9) * lightC * 0.78, clamp(foam * 1.4, 0.0, 1.0)); float a = max(clamp(foam, 0.0, 1.0) * 0.92, lip * 0.28);
  if (a < 0.004) discard;
  gl_FragColor = vec4(c, a);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  gl_FragColor.rgb = ditherOut(gl_FragColor.rgb);
}` });
  const m = new THREE.Mesh(g, mat); m.renderOrder = 2; m.frustumCulled = false; m.name = 'breakers'; m.userData.cutPad = 1.5; scene.add(m); STATS.draws++;
}
function buildSwash() {
  // the run-up edge is where the swash level crosses the interpolated sand, so the mesh must be fine (it was 0.5 m, and
  // the edge showed the triangles as a jagged, blocky line); the edge is also anti-aliased with fwidth
  const xs = [], rows = 40; for (let x = -80; x <= 80.01; x += 0.25) xs.push(x);
  const pos = [], idx = [];
  for (let i = 0; i < xs.length; i++) for (let r = 0; r <= rows; r++) { const x = xs[i], s = -1.8 + r / rows * 7.6, z = shoreZ(x) + s; pos.push(x, terrainH(x, z) + 0.008, z); if (i < xs.length - 1 && r < rows) { const a = i * (rows + 1) + r; idx.push(a, a + 1, a + rows + 1, a + 1, a + rows + 2, a + rows + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    uniforms: SHU, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, extensions: { derivatives: true },
    vertexShader: 'varying vec3 vW; void main(){ vec4 wp=modelMatrix*vec4(position,1.0); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }',
    fragmentShader: 'uniform float uTime; uniform vec3 uSunCol,uSunDir,uAmbCol,uHazeCol; varying vec3 vW;\n' + GLSL_NOISE + GLSL_SWASH + GLSL_DITHER + `
void main(){
  float x=vW.x, y=vW.y-0.008; float lvl=swashLevel(x,uTime); float th=lvl-y; float fwt=max(fwidth(th),1e-4); float cov=smoothstep(-fwt,fwt,th); if(cov<=0.0) discard;
  float ph=swPh(x,uTime); float up=1.0-smoothstep(0.25,0.35,ph); float fp=length(fwidth(vW.xz));
  float fn=vn(vW.xz*5.0+vec2(0.0,uTime*0.4))*0.6+mix(vn(vW.xz*13.0+uTime*0.2),0.5,smoothstep(0.02,0.08,fp))*0.4;
  float edge=1.0-smoothstep(0.0,max(0.02+0.03*up,fwt*2.0),th);
  float foam=edge*smoothstep(0.35,0.65,fn+0.25*up)+(1.0-smoothstep(0.0,0.1,th))*0.2*fn;
  float lace=(1.0-up)*smoothstep(0.55,0.72,fn)*(1.0-smoothstep(0.02,0.14,th))*0.55;
  foam=clamp(max(foam,lace),0.0,1.0);
  vec3 lightC=uSunCol*max(uSunDir.y,0.0)*0.8+uAmbCol*1.2;
  vec3 water=mix(uHazeCol*0.8,vec3(0.06,0.4,0.38)*lightC,0.45);
  float ends=1.0-smoothstep(70.0,80.0,abs(x));
  float a=clamp(th*10.0,0.0,0.5)*ends;
  vec3 c=mix(water,vec3(0.88)*lightC*0.7,foam); a=max(a,foam*0.9*ends)*cov;
  gl_FragColor=vec4(c,a);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  gl_FragColor.rgb=ditherOut(gl_FragColor.rgb);
}`
  });
  const m = new THREE.Mesh(g, mat); m.renderOrder = 3; m.name = 'swash'; m.userData.cutPad = 0.5; scene.add(m); STATS.draws++;
}

