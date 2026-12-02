// ===================== 37 PHYSICAL SKY (single-scattering atmosphere) =====================
// Rayleigh + Mie scattering with ozone absorption and the Earth's shadow, integrated along each view ray.
// The GPU version renders a small sky texture (refreshed as the sun moves) that skyBase() samples when uPhys is on;
// the JS version gives matching colours for the sun, ambient light and aerial haze.
const PSKY = { rt: null, scene: null, cam: null, mat: null, key: '', t: 0, alt: 120, hzk: 0.32, turb: 0.7, g: 0.8 };
const PSKY_CORE = () => `
#define HZK ${PSKY.hzk.toFixed(3)}
#define MIEG ${PSKY.g.toFixed(3)}
const float pRe=6360e3, pRa=6420e3, pHr=8000.0, pHm=1200.0;
const vec3 pBR=vec3(5.8e-6,13.5e-6,33.1e-6); const float pBM=21e-6; const vec3 pBO=vec3(0.65e-6,1.88e-6,0.085e-6);
float pRsi(vec3 o, vec3 d, float r){ float b=dot(o,d), c=dot(o,o)-r*r, h=b*b-c; if(h<0.0) return -1.0; return -b+sqrt(h); }
float pHit(vec3 o, vec3 d, float r){ float b=dot(o,d), c=dot(o,o)-r*r, h=b*b-c; if(h<0.0||b>0.0) return -1.0; return -b-sqrt(h); }
float pCh(float X, float h, float c){ float s=sqrt(X+h); if(c>=0.0) return s/(s*c+1.0)*exp(-h); float x0=sqrt(max(1.0-c*c,0.0))*(X+h); float c0=sqrt(x0); return 2.0*c0*exp(min(X-x0,60.0))-s/(1.0-s*c)*exp(-h); }
uniform float uPAlt; uniform float uPTurb;
vec3 physSky(vec3 v, vec3 s){ // quadratic step spacing (fine near the eye) with energy-conserving per-step integration, so long horizontal rays stay accurate
  vec3 o=vec3(0.0,pRe+uPAlt,0.0);
  float L=pRsi(o,v,pRa); float tg=pHit(o,v,pRe); if(tg>0.0) L=tg;
  float bm=pBM*uPTurb, mu=dot(v,s), pR=0.0596831*(1.0+mu*mu), g=MIEG, pM=0.1193662*(1.0-g*g)*(1.0+mu*mu)/((2.0+g*g)*pow(max(1.0+g*g-2.0*g*mu,1e-4),1.5));
  vec3 Tv=vec3(1.0), acc=vec3(0.0); float odR=0.0, t0=0.0;
  for(int i=0;i<16;i++){ float x1=float(i+1)/16.0, t1=L*x1*x1, ds=t1-t0; vec3 p=o+v*(0.5*(t0+t1)); t0=t1; float r=length(p), h=max(r-pRe,0.0), dnR=exp(-h/pHr), dnM=exp(-h/pHm); odR+=dnR*ds;
    float cz=dot(p/r,s), sw=1.0; if(pHit(p,s,pRe)>0.0){ float ps=dot(p,s); float a=sqrt(max(r*r-ps*ps,0.0))-pRe; sw=0.35*exp(a/2500.0); cz=0.0; }
    float lR=pHr*pCh(pRe/pHr,h/pHr,cz), lM=pHm*pCh(pRe/pHm,h/pHm,cz);
    vec3 Ts=exp(-(pBR*lR+bm*1.11*lM+pBO*lR*1.5))*sw, sig=pBR*dnR+bm*1.11*dnM+pBO*1.5*dnR, st=exp(-sig*ds);
    acc+=(pBR*dnR*pR+bm*dnM*pM)*Ts*Tv*(1.0-st)/max(sig,vec3(1e-12)); Tv*=st; }
  vec3 ms=pBR*min(odR,25000.0)*exp(-max(-s.y,0.0)*12.0)*smoothstep(0.14,-0.02,s.y);
  vec3 c=20.0*acc+ms*0.2; float lc=dot(c,vec3(0.3,0.59,0.11)); return mix(c,vec3(lc)*vec3(0.9,0.97,1.1),HZK*exp(-abs(v.y)*9.0)*smoothstep(-0.05,0.25,s.y));
}`;
function physSkyInit() {
  if (PSKY.rt) return;
  const fl = renderer.capabilities.isWebGL2 || renderer.extensions.get('OES_texture_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
  PSKY.rt = new THREE.WebGLRenderTarget(512, 256, { type: fl, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping, depthBuffer: false, stencilBuffer: false });
  PSKY.rt.texture.generateMipmaps = false; PSKY.u = { uSD: { value: new THREE.Vector3(0, 1, 0) }, uPAlt: { value: PSKY.alt }, uPTurb: { value: PSKY.turb }, uScale: { value: fl === THREE.UnsignedByteType ? 0.125 : 1 } };
  PSKY.mat = new THREE.ShaderMaterial({ uniforms: PSKY.u, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
    fragmentShader: 'uniform vec3 uSD; uniform float uScale; varying vec2 vUv;\n' + PSKY_CORE() + `
void main(){ float t=vUv.y*2.0-1.0; float e=sign(t)*t*t*1.5707963; float az=(vUv.x-0.5)*6.2831853; vec3 v=vec3(sin(az)*cos(e),sin(e),-cos(az)*cos(e));
  vec3 c=physSky(normalize(vec3(v.x,max(v.y,-0.02),v.z)),normalize(uSD)); if(v.y<-0.02) c*=0.6; gl_FragColor=vec4(c*uScale,1.0); }` });
  PSKY.scene = new THREE.Scene(); PSKY.cam = new THREE.Camera(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), PSKY.mat); q.frustumCulled = false; PSKY.scene.add(q);
  SHU.tPhysSky.value = PSKY.rt.texture; SHU.uPhys.value = 1;
}
// refresh the sky texture when the sun has moved; the texture's scale is undone in skyBase via uPhys
function physSkyUpdate(force) {
  if (!PSKY.rt) return; const d = SHU.uSunDir.value, key = d.x.toFixed(3) + d.y.toFixed(3) + d.z.toFixed(3) + PSKY.u.uPTurb.value.toFixed(2);
  if (!force && (key === PSKY.key || (XR.on && performance.now() - (PSKY.lastT || 0) < 400))) return; PSKY.key = key; PSKY.lastT = performance.now(); PSKY.u.uSD.value.copy(d);
  const prev = renderer.getRenderTarget(), tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(PSKY.rt); renderer.render(PSKY.scene, PSKY.cam); renderer.setRenderTarget(prev); renderer.toneMapping = tm;
  SHU.uPhys.value = PSKY.u.uScale.value === 1 ? 1 : 8; }
// ---- JS twin of physSky(), for the sun colour, ambient light and haze ----
const PJ = { Re: 6360e3, Ra: 6420e3, Hr: 8000, Hm: 1200, BR: [5.8e-6, 13.5e-6, 33.1e-6], BM: 21e-6, BO: [0.65e-6, 1.88e-6, 0.085e-6] };
function pjRsi(o, d, r) { const b = o[0] * d[0] + o[1] * d[1] + o[2] * d[2], c = o[0] * o[0] + o[1] * o[1] + o[2] * o[2] - r * r, h = b * b - c; return h < 0 ? -1 : -b + Math.sqrt(h); }
function pjHit(o, d, r) { const b = o[0] * d[0] + o[1] * d[1] + o[2] * d[2], c = o[0] * o[0] + o[1] * o[1] + o[2] * o[2] - r * r, h = b * b - c; return h < 0 || b > 0 ? -1 : -b - Math.sqrt(h); }
function pjCh(X, h, c) { const s = Math.sqrt(X + h); if (c >= 0) return s / (s * c + 1) * Math.exp(-h); const x0 = Math.sqrt(Math.max(1 - c * c, 0)) * (X + h), c0 = Math.sqrt(x0); return 2 * c0 * Math.exp(Math.min(X - x0, 60)) - s / (1 - s * c) * Math.exp(-h); }
function physSkyJS(v, s, turb) {
  const P = PJ, o = [0, P.Re + PSKY.alt, 0], bm = P.BM * (turb || 1); let L = pjRsi(o, v, P.Ra); const tg = pjHit(o, v, P.Re); if (tg > 0) L = tg;
  const mu = v[0] * s[0] + v[1] * s[1] + v[2] * s[2], pR = 0.0596831 * (1 + mu * mu), g = PSKY.g, pM = 0.1193662 * (1 - g * g) * (1 + mu * mu) / ((2 + g * g) * Math.pow(Math.max(1 + g * g - 2 * g * mu, 1e-4), 1.5));
  const Tv = [1, 1, 1], acc = [0, 0, 0]; let odR = 0, t0 = 0;
  for (let i = 0; i < 16; i++) { const x1 = (i + 1) / 16, t1 = L * x1 * x1, ds = t1 - t0, tm = 0.5 * (t0 + t1); t0 = t1; const p = [o[0] + v[0] * tm, o[1] + v[1] * tm, o[2] + v[2] * tm], r = Math.hypot(p[0], p[1], p[2]), h = Math.max(r - P.Re, 0), dnR = Math.exp(-h / P.Hr), dnM = Math.exp(-h / P.Hm); odR += dnR * ds;
    let cz = (p[0] * s[0] + p[1] * s[1] + p[2] * s[2]) / r, sw = 1; if (pjHit(p, s, P.Re) > 0) { const ps = p[0] * s[0] + p[1] * s[1] + p[2] * s[2], a = Math.sqrt(Math.max(r * r - ps * ps, 0)) - P.Re; sw = 0.35 * Math.exp(a / 2500); cz = 0; }
    const lR = P.Hr * pjCh(P.Re / P.Hr, h / P.Hr, cz), lM = P.Hm * pjCh(P.Re / P.Hm, h / P.Hm, cz);
    for (let k = 0; k < 3; k++) { const Ts = Math.exp(-(P.BR[k] * lR + bm * 1.11 * lM + P.BO[k] * lR * 1.5)) * sw, sig = P.BR[k] * dnR + bm * 1.11 * dnM + P.BO[k] * 1.5 * dnR, st = Math.exp(-sig * ds);
      acc[k] += (P.BR[k] * dnR * pR + bm * dnM * pM) * Ts * Tv[k] * (1 - st) / Math.max(sig, 1e-12); Tv[k] *= st; } }
  const msk = Math.exp(-Math.max(-s[1], 0) * 12) * sstepJS(0.14, -0.02, s[1]);
  const c = [0, 1, 2].map(k => 20 * acc[k] + P.BR[k] * Math.min(odR, 25000) * msk * 0.2), lc = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11, hk = PSKY.hzk * Math.exp(-Math.abs(v[1]) * 9) * sstepJS(-0.05, 0.25, s[1]), tn = [0.9, 0.97, 1.1];
  return c.map((x, k) => x + (lc * tn[k] - x) * hk); }
function sstepJS(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
// sunlight reaching the viewer: transmittance along the sun ray (0 once the sun is below the horizon)
function physSunJS(s, turb) {
  const P = PJ, h = PSKY.alt, bm = P.BM * (turb || 1), o = [0, P.Re + h, 0]; if (pjHit(o, s, P.Re) > 0) return [0, 0, 0];
  const cz = s[1], lR = P.Hr * pjCh(P.Re / P.Hr, h / P.Hr, cz), lM = P.Hm * pjCh(P.Re / P.Hm, h / P.Hm, cz);
  return [0, 1, 2].map(k => Math.exp(-(P.BR[k] * lR + bm * 1.11 * lM + P.BO[k] * lR * 1.5))); }
// ---- tiling cloud noise (v56) ----
// One 1024² texture made on the GPU at start-up and kept for the whole session, read by skyClouds() (03) instead of
// value noise worked out per pixel: R = cloud shape (periodic Perlin fbm mixed with inverted Worley billows),
// G/B = the shape's gradient (for lighting the side of each puff that faces the sun), A = a second Perlin fbm (detail,
// wisps, cirrus, the Milky Way's mottling). Every octave wraps at the tile's edge, so the tile repeats without a seam;
// it is mipmapped with anisotropic filtering, so clouds towards the horizon fade into soft texture instead of crawling.
const CNZ = { res: 1024, rt: null, aniso: 4 };
const CN_GLSL = `
vec2 cnH(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float cnGrad(vec2 i, vec2 f, float per, float sd){ float a = cnH(mod(i, per) + sd).x * 6.2831853; return dot(vec2(cos(a), sin(a)), f); }
float cnPerlin(vec2 p, float per, float sd){ vec2 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = cnGrad(i, f, per, sd), b = cnGrad(i + vec2(1.0, 0.0), f - vec2(1.0, 0.0), per, sd), c = cnGrad(i + vec2(0.0, 1.0), f - vec2(0.0, 1.0), per, sd), d = cnGrad(i + 1.0, f - 1.0, per, sd);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y) * 1.4142; }
float cnWorley(vec2 p, float per, float sd){ vec2 i = floor(p), f = p - i; float d = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)); vec2 r = o + 0.15 + 0.7 * cnH(mod(i + o, per) + sd + 71.3) - f; d = min(d, dot(r, r)); }
  return sqrt(d); }
float cnFbm(vec2 uv, float per, float sd, int n){ float s = 0.0, a = 0.5, t = 0.0, q = per;
  for (int k = 0; k < 7; k++) { if (k >= n) break; s += a * cnPerlin(uv * q, q, sd + float(k) * 13.7); t += a; a *= 0.5; q *= 2.0; } return s / t; }
`;
function cloudNoiseInit() {
  if (CNZ.rt) { SHU.tCloudN.value = CNZ.rt.texture; return; }
  const N = CNZ.res, half = renderer.capabilities.isWebGL2 || renderer.extensions.get('OES_texture_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const cam = new THREE.Camera(), sc = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; sc.add(quad);
  const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  // pass 1: shape and fbm at full precision
  const raw = new THREE.WebGLRenderTarget(N, N, { type: half, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false, stencilBuffer: false });
  raw.texture.generateMipmaps = false;
  quad.material = new THREE.ShaderMaterial({ vertexShader: vs, depthTest: false, depthWrite: false, fragmentShader: 'varying vec2 vUv;\n' + CN_GLSL + `
void main(){ vec2 uv = vUv;
  // Perlin fbm gives the clouds' layout, inverted Worley the round billows they are built from ('Perlin-Worley')
  float pf = cnFbm(uv, 4.0, 0.0, 6) * 0.5 + 0.5;
  float wf = (1.0 - cnWorley(uv * 8.0, 8.0, 3.0)) * 0.58 + (1.0 - cnWorley(uv * 16.0, 16.0, 5.0)) * 0.28 + (1.0 - cnWorley(uv * 32.0, 32.0, 9.0)) * 0.14;
  float sh = clamp((pf - (1.0 - wf) * 0.62) / (1.0 - (1.0 - wf) * 0.62) * 0.9 + 0.12, 0.0, 1.0);
  float fb = cnFbm(uv + 0.37, 8.0, 41.0, 7) * 0.5 + 0.5;
  gl_FragColor = vec4(sh, 0.0, 0.0, fb); }` });
  const prev = renderer.getRenderTarget(), tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
  renderer.setRenderTarget(raw); renderer.render(sc, cam);
  // pass 2: the shape's gradient by central differences over ±2 texels, packed with the rest into a mipmapped 8-bit texture
  const rt = new THREE.WebGLRenderTarget(N, N, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false, stencilBuffer: false, anisotropy: Math.min(CNZ.aniso, renderer.capabilities.getMaxAnisotropy()) });
  rt.texture.generateMipmaps = true;
  quad.material.dispose();
  quad.material = new THREE.ShaderMaterial({ vertexShader: vs, depthTest: false, depthWrite: false, uniforms: { tR: { value: raw.texture } }, fragmentShader: `uniform sampler2D tR; varying vec2 vUv;
void main(){ float e = 2.0 / ${N.toFixed(1)}; vec4 c = texture2D(tR, vUv);
  float gx = texture2D(tR, vUv + vec2(e, 0.0)).r - texture2D(tR, vUv - vec2(e, 0.0)).r, gy = texture2D(tR, vUv + vec2(0.0, e)).r - texture2D(tR, vUv - vec2(0.0, e)).r;
  vec2 g = vec2(gx, gy) / (2.0 * e);
  gl_FragColor = vec4(c.r, clamp(0.5 + g / 96.0, 0.0, 1.0), c.a); }` });
  renderer.setRenderTarget(rt); renderer.render(sc, cam); renderer.setRenderTarget(prev); renderer.toneMapping = tm;
  quad.material.dispose(); quad.geometry.dispose(); raw.dispose();
  CNZ.rt = rt; SHU.tCloudN.value = rt.texture;
}
