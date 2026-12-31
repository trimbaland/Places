// ===================== 03 RENDER =====================

// v59: shadows fade out over the outer tenth of the sun's shadow window instead of stopping at a hard line (shadowFollow, 15).
(function () { const k = 'shadowmap_pars_fragment', s = THREE.ShaderChunk[k], i = s.indexOf('float getShadow('), j = s.indexOf('return shadow;', i);
  if (i >= 0 && j > i) THREE.ShaderChunk[k] = s.slice(0, j) + 'vec2 shE = min(shadowCoord.xy, 1.0 - shadowCoord.xy); return mix(1.0, shadow, clamp(min(shE.x, shE.y) * 10.0, 0.0, 1.0));' + s.slice(j + 14);
  else console.warn('shadow edge fade: chunk not found'); })();
// v81b: a cheap shadow filter for the headset, switched by the sun's shadow.radius (a uniform three already sends to every
// lit material, so no shader recompiles): radius > 99 = 2x2 bilinear PCF (4 reads instead of r128's ~16 for PCFSoft),
// radius > 199 = no reads at all (the cost map's "shadow look-ups" test). XR sets it in xrLoopBody (shadowLite).
(function () { const k = 'shadowmap_pars_fragment', s = THREE.ShaderChunk[k], a = 'if ( frustumTest ) {', i = s.indexOf(a, s.indexOf('float getShadow('));
  if (i < 0) { console.warn('shadow lite: chunk not found'); return; }
  const lite = 'if ( frustumTest && shadowRadius > 199.0 ) { shadow = 1.0; } else if ( frustumTest && shadowRadius > 99.0 ) {' +
    ' vec2 ts = 1.0 / shadowMapSize; vec2 st = shadowCoord.xy * shadowMapSize - 0.5; vec2 fr = fract(st); vec2 b0 = (floor(st) + 0.5) * ts;' +
    ' float s00 = texture2DCompare(shadowMap, b0, shadowCoord.z), s10 = texture2DCompare(shadowMap, b0 + vec2(ts.x, 0.0), shadowCoord.z),' +
    ' s01 = texture2DCompare(shadowMap, b0 + vec2(0.0, ts.y), shadowCoord.z), s11 = texture2DCompare(shadowMap, b0 + ts, shadowCoord.z);' +
    ' shadow = mix(mix(s00, s10, fr.x), mix(s01, s11, fr.x), fr.y); } else ';
  THREE.ShaderChunk[k] = s.slice(0, i) + lite + s.slice(i); })();
// v83: point lights out of range or switched off (intensity 0) skip the BRDF. three r128 ran RE_Direct for every point light in
// every lit pixel (New York has 14), even where the light's own range made it zero: the far city and the daylit terraces paid for
// lamps hundreds of metres away. Same image (a zero light adds nothing); the branch is coherent over big areas.
(function () { const k = 'lights_fragment_begin', s = THREE.ShaderChunk[k], i0 = s.indexOf('NUM_POINT_LIGHTS > 0'), a = 'RE_Direct( directLight, geometry, material, reflectedLight );', i = s.indexOf(a, i0);
  if (i0 < 0 || i < 0) { console.warn('point light skip: chunk not found'); return; }
  THREE.ShaderChunk[k] = s.slice(0, i) + 'if ( directLight.visible ) ' + a + s.slice(i + a.length); })();
// v127: the same for the sun: a surface that faces away from it doesn't read the shadow map, and one that is in shadow (or a sun that has set) doesn't work out a highlight
// that would be multiplied by nothing. Same image.
(function () { const k = 'lights_fragment_begin', s = THREE.ShaderChunk[k], i0 = s.indexOf('getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );'), a = 'RE_Direct( directLight, geometry, material, reflectedLight );', i = s.indexOf(a, i0), e = s.indexOf(';', i0) + 1;
  if (i0 < 0 || i < 0) { console.warn('sun skip: chunk not found'); return; }
  THREE.ShaderChunk[k] = s.slice(0, e) + ' directLight.visible = dot( geometry.normal, directLight.direction ) > 0.0;' + s.slice(e, i) + 'if ( directLight.visible && directLight.color.r + directLight.color.g + directLight.color.b > 0.0 ) ' + a + s.slice(i + a.length); })();
let renderer, scene, camera, sunLight, hemi, skyMesh, skyMat, skyScene, pmrem, envRT = null, GL2 = false;
const MATS = {};
const QUALITY = { level: IS_MOBILE ? 'standard' : 'high' };
const RES = { scale: 1, cap: 1, lastChange: 0, frames: 0, acc: 0, slow: 0, fast: 0 };
// shared uniforms (same objects referenced by every patched material)
const SHU = {
  tSkyC: { value: null }, uSkyC: { value: 0 }, tSkyB: { value: null }, tSkyB2: { value: null }, uSkyB: { value: 0 }, uSkyBX: { value: 0 }, uSkyBD: { value: new THREE.Vector4() },
  uTime: { value: 0 }, uSoft: { value: 1 }, uLite: { value: 0 }, uSite: { value: null }, uSiteRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uLightMap: { value: null },
  uLightOn: { value: new THREE.Vector4() }, uCoverAmb: { value: 0.42 }, uCoverSpec: { value: 0.35 }, uWet: { value: 0 },
  uPoolCol: { value: new THREE.Color(1.0, 0.55, 0.24) }, uPT0: { value: new THREE.Color(1, 1, 1) }, uPT1: { value: new THREE.Color(1, 1, 1) }, uPT2: { value: new THREE.Color(1, 1, 1) }, uPT3: { value: new THREE.Color(1, 1, 1) }, uHazeCol: { value: new THREE.Color(0.5, 0.6, 0.7) }, uHazeSun: { value: new THREE.Color(0.8, 0.6, 0.4) },
  uHazeDen: { value: 0.0011 }, uHazeY0: { value: 0 }, uHazeK: { value: 0.01 }, uHazeInt: { value: 0 }, uHazeSunAmt: { value: 0 }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uWind: { value: new THREE.Vector2(0.45, 0.89) }, uWindStr: { value: 1 },
  uPhys: { value: 0 }, tPhysSky: { value: null }, uSunCol: { value: new THREE.Color(1, 1, 1) }, uDayF: { value: 1 }, uSetF: { value: 0 }, uNightF: { value: 0 }, uCloud: { value: 0.15 }, uCloudGlow: { value: new THREE.Vector3(0, 0, 0) }, uCloudDark: { value: 0 },
  uMoonDir: { value: new THREE.Vector3(0, 0.5, -1).normalize() }, uCel: { value: new THREE.Matrix3() }, uStarTex: { value: null }, uStarK: { value: 1.8 }, uMoonSz: { value: 1 }, uGalPole: { value: new THREE.Vector3(0.5, 0.25, 0.83).normalize() }, uMwK: { value: 0.35 }, uFlash: { value: 0 }, uCloudOff: { value: new THREE.Vector2() }, uRain: { value: 0 }, uAmbCol: { value: new THREE.Color() }, uBounce: { value: new THREE.Color() }, uCloudSun: { value: new THREE.Color() }, uCloudStreak: { value: 0.5 }, tCloudN: { value: null }, uCirrus: { value: 1 }, uPlanet: { value: new THREE.Vector3(0, 0.3, -1).normalize() },
  uGrOn: { value: 0 }, uGrLift: { value: new THREE.Vector3() }, uGrGain: { value: new THREE.Vector3(1, 1, 1) }, uGrGam: { value: new THREE.Vector3(1, 1, 1) }, uGrSat: { value: 1 }, uGrCon: { value: 1 }, uGrTame: { value: 0 }, uGrSoft: { value: 0.34 }, uDuskK: { value: 0 }, uDuskH: { value: new THREE.Color(0.016, 0.026, 0.055) }, uDuskZ: { value: new THREE.Color(0.0045, 0.0095, 0.034) },
  uArtK: { value: 0 }, uArtA: { value: new THREE.Color() }, uArtB: { value: new THREE.Color() }, uArtC: { value: new THREE.Color() }, uArtD: { value: new THREE.Color() }, uArtLb: { value: 0 }, uArtGc: { value: 0 }, uArtEx: { value: 1 }, uArtBw: { value: 0.09 }, uArtZr: { value: 0.55 }, uArtUp: { value: 0 }, uSunR: { value: 0.0058 }, uSunGl: { value: 0 }, uArtTi: { value: 0 }, uArtKn: { value: 0.35 },
  // rooms (18_rooms_light, v50): boxes, windows, the reference vector form factor per room, daylight and AO parameters
  uRmA: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uRmB: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uRmFL: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uRmFH: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) },
  uRmRef: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uWnO: { value: [0, 1, 2, 3, 4, 5, 6, 7].map(() => new THREE.Vector3()) },
  uWnI: { value: [0, 1, 2, 3, 4, 5, 6, 7].map(() => new THREE.Vector3()) }, uWnR: { value: [0, 1, 2, 3, 4, 5, 6, 7].map(() => new THREE.Vector4()) }, uRmN: { value: 0 }, uWnN: { value: 0 },
  uDLp: { value: new THREE.Vector4(0, 0.6, 0.4, 1.8) }, uAOp: { value: new THREE.Vector4(0.34, 0.3, 0.5, 0) },
  uEnvP: { value: new THREE.Vector3() }, uEnvA: { value: new THREE.Vector3() }, uEnvB: { value: new THREE.Vector3() }, uEnvBox: { value: 0 }
};
const GLSL_NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);float a=h21(i),b=h21(i+vec2(1.0,0.0)),c=h21(i+vec2(0.0,1.0)),d=h21(i+vec2(1.0,1.0));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fbm5(vec2 p){float s=0.0,a=0.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.07+vec2(1.7,9.2);a*=0.5;}return s;}
float fbm3(vec2 p){float s=0.0,a=0.5;for(int i=0;i<3;i++){s+=a*vn(p);p=p*2.07+vec2(1.7,9.2);a*=0.5;}return s*1.14;}
`;
// Output dithering (triangular, +-1 code value, interleaved-gradient noise): skies and water at sunset are long smooth
// gradients, and in 8 bits they band; with the headset's foveation the bands turned into visible squares.
const GLSL_DITHER = 'float ignN(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }\nvec3 ditherOut(vec3 c){ return c + (ignN(gl_FragCoord.xy) + ignN(gl_FragCoord.xy + vec2(47.0, 17.0)) - 1.0) / 255.0; }\n';
// Steam from a cup: a column that is always there and widens as it rises, curling with slow warped noise. The old
// versions cut the column with a noise threshold, so the flow broke into separate puffs and gaps.
const GLSL_STEAM = `
float stH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float stN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(stH(i), stH(i + vec2(1.0, 0.0)), f.x), mix(stH(i + vec2(0.0, 1.0)), stH(i + vec2(1.0, 1.0)), f.x), f.y); }
float steamA(vec2 uv, float t){ float y = uv.y;
  float wob = (stN(vec2(y * 2.2 - t * 0.35, 3.1)) - 0.5) * 0.32 * y + 0.045 * sin(y * 9.0 - t * 1.7) * y;
  float x = uv.x - 0.5 - wob, w = 0.028 + 0.15 * y;
  float tx = stN(vec2(uv.x * 4.0 + wob * 3.0, y * 3.2 - t * 0.55)) * 0.6 + stN(vec2(uv.x * 9.0 - wob * 4.0, y * 7.0 - t * 1.1)) * 0.4;
  return exp(-x * x / (w * w)) * smoothstep(0.0, 0.06, y) * (1.0 - smoothstep(0.3, 1.0, y)) * (0.42 + 0.58 * smoothstep(0.2, 0.85, tx)); }
`;
// Distant cards (clouds): turn to face the viewer about the vertical axis only, in world space. A view-space billboard
// (mv.xy += offset) stays square to the screen, so in a headset it rolls with every tilt of the head.
const GLSL_UPRIGHT = 'vec3 uprightBB(vec3 c, vec2 q){ vec3 tc = cameraPosition - c; vec3 r = normalize(vec3(tc.z, 0.0, -tc.x) + vec3(1e-4, 0.0, 0.0)); return c + r * q.x + vec3(0.0, q.y, 0.0); }\n';
// Specular anti-aliasing for water and other glossy, bumpy surfaces: widen a highlight by how much the normal changes
// across one pixel (Kaplanyan-Hill / Toksvig style). Without it, tight sun glints flicker on and off pixel by pixel,
// which in a headset reads as crawling, pixelated water. specVar(N) is the extra roughness²; powAA keeps the energy.
const GLSL_SPECAA = `
float specVar(vec3 N){ vec3 dx = dFdx(N), dy = dFdy(N); return min(0.25, 2.0 * max(dot(dx, dx), dot(dy, dy))); }
float powAA(float c, float e, float v){ float a2 = 2.0 / (e + 2.0) + v; float e2 = max(2.0 / a2 - 2.0, 1.0); return pow(c, e2) * (e2 + 2.0) / (e + 2.0); }
`;
const GLSL_SKY = `
#if __VERSION__ >= 300 || defined(GL_OES_standard_derivatives)
#define SKY_D 1
#endif
uniform vec3 uSunDir; uniform vec3 uSunCol; uniform float uDayF; uniform float uSetF; uniform float uNightF; uniform float uCloud; uniform vec3 uCloudGlow; uniform float uCloudDark;
uniform vec3 uMoonDir; uniform mat3 uCel; uniform sampler2D uStarTex; uniform float uStarK, uMoonSz; uniform float uFlash; uniform vec2 uCloudOff; uniform vec3 uCloudSun; uniform float uCloudStreak; uniform vec3 uPlanet; uniform vec3 uGalPole; uniform float uMwK;
uniform float uPhys; uniform sampler2D tPhysSky;
uniform float uArtK; uniform vec3 uArtA; uniform vec3 uArtB; uniform vec3 uArtC; uniform vec3 uArtD; uniform float uArtLb; uniform float uArtGc; uniform float uArtEx; uniform float uArtBw; uniform float uArtZr; uniform float uArtUp; uniform float uSunR; uniform float uSunGl; uniform float uArtTi; uniform float uArtKn;
// the physical sky texture is sampled with a 4-tap cubic B-spline: bilinear on a coarse sky texture showed as square
// blocks in the strong gradients round a setting sun, especially at headset pixel density
const vec2 PHYS_RES = vec2(512.0, 256.0);
vec3 physTex(vec2 uv){ vec2 st = uv * PHYS_RES - 0.5, i = floor(st), f = st - i, f2 = f * f, f3 = f2 * f;
  vec2 w0 = (-f3 + 3.0 * f2 - 3.0 * f + 1.0) / 6.0, w1 = (3.0 * f3 - 6.0 * f2 + 4.0) / 6.0, w2 = (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0) / 6.0, w3 = f3 / 6.0;
  vec2 g0 = w0 + w1, g1 = w2 + w3, h0 = (i - 0.5 + w1 / g0) / PHYS_RES, h1 = (i + 1.5 + w3 / g1) / PHYS_RES;
  return (g0.y * (g0.x * texture2D(tPhysSky, h0) + g1.x * texture2D(tPhysSky, vec2(h1.x, h0.y))) + g1.y * (g0.x * texture2D(tPhysSky, vec2(h0.x, h1.y)) + g1.x * texture2D(tPhysSky, h1))).rgb; }
// a place can steer the sky's colours (horizon towards and away from the sun, mid sky, zenith) while keeping the physical sky's brightness;
// a soft knee keeps the glow round a low sun golden instead of burning to white
vec3 artSky(vec3 v, vec3 pc){
  if(uArtK<0.001) return pc; float vy=max(v.y,0.0);
  float tw=clamp(dot(normalize(v.xz+vec2(1e-5)),normalize(uSunDir.xz+vec2(1e-5)))*0.5+0.5,0.0,1.0);
  vec3 hz=mix(uArtB,uArtA,pow(tw,4.0)); vec3 md=mix(uArtC,mix(uArtC,uArtA,0.3),pow(tw,6.0));
  vec3 tg=mix(hz,md,smoothstep(0.0,uArtBw,vy)); tg=mix(tg,uArtD,smoothstep(0.06,uArtZr,vy));
  vec3 lw=vec3(0.2126,0.7152,0.0722); vec3 o=tg/max(dot(tg,lw),1e-4)*dot(pc,lw);
  o*=(1.0+uArtLb*exp(-vy*9.0)*pow(tw,3.0))*(1.0-uArtUp*smoothstep(0.03,0.3,vy)*pow(tw,2.0));
  { float ang=acos(clamp(dot(v,uSunDir),-1.0,1.0)); o*=1.0-uArtTi*(1.0-exp(-ang*ang/0.022))*exp(-vy*3.0)*tw*tw; }
  o=mix(pc,o,uArtK); float le=dot(o,lw)*uArtEx; float ex=max(le-uArtKn,0.0); return o*(uArtKn+ex/(1.0+ex*uArtGc))/max(le,uArtKn); }
vec3 skyBase(vec3 v){
  if(uPhys>0.5){ vec2 puv=vec2(atan(v.x,-v.z)*0.1591549+0.5,0.5+0.5*sign(v.y)*sqrt(abs(asin(clamp(v.y,-1.0,1.0)))*0.6366198)); vec3 pc=artSky(v,physTex(puv)*uPhys); float pg=dot(pc,vec3(0.3,0.5,0.2)); return mix(pc,vec3(pg)*vec3(0.92,0.96,1.0)*0.8,uCloudDark*0.65); }
  float vy=max(v.y,0.0);
  vec2 hs=normalize(uSunDir.xz+vec2(1e-5)); vec2 hv=normalize(v.xz+vec2(1e-5));
  float tw=clamp(dot(hv,hs)*0.5+0.5,0.0,1.0);
  vec3 zen=mix(vec3(0.0016,0.0028,0.008),vec3(0.085,0.20,0.52),uDayF);
  vec3 hor=mix(vec3(0.0055,0.008,0.018),vec3(0.50,0.63,0.80),uDayF);
  vec3 setH=mix(vec3(0.30,0.16,0.32),vec3(1.35,0.50,0.14),pow(tw,2.5));
  hor=mix(hor,setH*max(uDayF,0.22),uSetF);
  zen=mix(zen,vec3(0.07,0.09,0.24)*max(uDayF,0.25),uSetF*0.7);
  vec3 c=mix(zen,hor,pow(max(1.0-vy,0.0),3.5));
  { float post=smoothstep(0.02,-0.08,uSunDir.y);
    vec3 g0=mix(vec3(1.45,0.45,0.08),vec3(1.15,0.24,0.06),post), g1=mix(vec3(1.05,0.62,0.22),vec3(0.85,0.32,0.16),post), g2=mix(vec3(0.75,0.36,0.5),vec3(0.48,0.2,0.42),post), g3=vec3(0.15,0.16,0.4);
    vec3 ramp=vy<0.06?mix(g0,g1,vy/0.06):(vy<0.2?mix(g1,g2,(vy-0.06)/0.14):mix(g2,g3,clamp((vy-0.2)/0.35,0.0,1.0)));
    c=mix(c,ramp*max(uDayF,0.22),uSetF*pow(tw,1.2)*0.55); }
  c+=uSetF*vec3(0.85,0.32,0.38)*pow(tw,1.5)*exp(-vy*5.0)*0.45*max(uDayF,0.18);
  { float tw2=max(1.0-tw,0.0); float twi=smoothstep(0.07,-0.005,uSunDir.y)*smoothstep(-0.22,-0.02,uSunDir.y); float hes=clamp(-uSunDir.y*1.1,0.0,0.14);
    c+=vec3(0.62,0.3,0.45)*exp(-abs(vy-hes-0.035)*19.0)*pow(tw2,1.6)*twi*0.6*max(uDayF,0.15);
    c*=1.0-0.45*(1.0-smoothstep(hes-0.008,hes+0.012,vy))*pow(tw2,1.4)*twi; }
  float mu=max(dot(v,uSunDir),0.0);
  c+=uSunCol*(pow(mu,6.0)*0.065+pow(mu,48.0)*0.22+pow(mu,700.0)*1.1)*(0.35+0.65*uSetF)*(1.0-uCloud*0.55);
  float g=dot(c,vec3(0.3,0.5,0.2));
  c=mix(c,vec3(g)*vec3(0.92,0.96,1.0)*0.8,uCloudDark*0.65);
  return c;
}
// ---- clouds (v56): a tiling noise texture (CNZ, 37) instead of value noise worked out per pixel ----
// The old clouds were five octaves of value noise smeared along the wind: shapeless at headset pixel density, and
// expensive (ten noise calls per sky pixel). Now: a cumulus layer (Perlin-Worley shape, sampled with a cubic B-spline so
// the big shapes stay smooth when magnified overhead, with two detail octaves eroding the edges), lit from the side that
// faces the sun, darker where thick, glowing at thin edges near the sun, warm underneath when the sun is low, and fading
// into the haze towards the horizon; and a thin, fibrous cirrus layer high up that stays lit after sunset.
// Texture coordinates carry explicit gradients, so the mip level follows the pixel's real footprint (no sparkle).
#if __VERSION__ >= 300
#define CNT(c, a, b) textureGrad(tCloudN, c, a, b)
#else
#define CNT(c, a, b) texture2D(tCloudN, c)
#endif
uniform sampler2D tCloudN; uniform float uCirrus;
const float CN_RES = 1024.0;
vec4 cnBS(vec2 uv, vec2 gx, vec2 gy){ vec2 st = uv * CN_RES - 0.5, i = floor(st), f = st - i, f2 = f * f, f3 = f2 * f;
  vec2 w0 = (-f3 + 3.0 * f2 - 3.0 * f + 1.0) / 6.0, w1 = (3.0 * f3 - 6.0 * f2 + 4.0) / 6.0, w2 = (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0) / 6.0, w3 = f3 / 6.0;
  vec2 g0 = w0 + w1, g1 = w2 + w3, h0 = (i - 0.5 + w1 / g0) / CN_RES, h1 = (i + 1.5 + w3 / g1) / CN_RES;
  return g0.y * (g0.x * CNT(h0, gx, gy) + g1.x * CNT(vec2(h1.x, h0.y), gx, gy)) + g1.y * (g0.x * CNT(vec2(h0.x, h1.y), gx, gy) + g1.x * CNT(h1, gx, gy)); }
vec4 skyClouds(vec3 v, bool hq, vec3 skyC){
  float vy = max(v.y, 0.0), mu = max(dot(v, uSunDir), 0.0);
  vec3 lw = vec3(0.2126, 0.7152, 0.0722);
  // the cloud plane: distance in cloud-base heights, kept finite towards the horizon
  vec2 p = v.xz / (vy + 0.12) * 0.5;
  float sk = 1.0 + 0.8 * uCloudStreak; p = vec2(p.x / sk, p.y * (1.0 + 0.25 * uCloudStreak));
  vec2 uvA = p * 0.3 + uCloudOff * 0.33;
#ifdef SKY_D
  vec2 gx = dFdx(uvA), gy = dFdy(uvA);
#else
  vec2 gx = vec2(0.0), gy = vec2(0.0);
#endif
  float cov = clamp(uCloud, 0.0, 1.0);
  float reg = CNT(uvA * 0.19 + 0.53, gx * 0.19, gy * 0.19).a;
  float th = mix(0.74, 0.06, pow(cov, 0.75)) - (reg - 0.5) * 0.5 * (1.0 - cov * 0.6);
  vec4 A = hq ? cnBS(uvA, gx, gy) : CNT(uvA, gx, gy);
  float dn = A.r - th;
#ifdef SKY_D
  if (dn < -0.24) return vec4(0.0);   // clear sky here: skip the detail (the gradients are explicit, so this branch is safe)
#endif
  const mat2 R1 = mat2(0.8, -0.6, 0.6, 0.8), R2 = mat2(-0.28, 0.96, -0.96, -0.28);
  float d1 = CNT(R1 * uvA * 4.7 + 0.31, R1 * gx * 4.7, R1 * gy * 4.7).a;
  float d2 = hq ? CNT(R2 * uvA * 17.0 + 0.71, R2 * gx * 17.0, R2 * gy * 17.0).a : 0.5;
  float edge = 1.0 - smoothstep(0.0, 0.22, dn);
  dn += ((d1 - 0.5) * 0.34 + (d2 - 0.5) * 0.16) * (0.35 + 0.65 * edge);
  float al = smoothstep(-0.01, 0.11, dn), tk = smoothstep(0.0, 0.3, dn) * (0.6 + 0.4 * smoothstep(0.3, 0.7, A.r));
  // light: the slope of the shape towards the sun (G/B hold its gradient), thickness, forward scattering at thin edges
  vec2 gr = (A.gb - 0.5) * 96.0; vec2 sH = uSunDir.xz;
  // low cloud falls into the Earth's shadow soon after sunset (about -1.5 degrees; a little later towards the sun, where it is far away)
  float twv = max(dot(normalize(v.xz + vec2(1e-5)), normalize(sH + vec2(1e-5))), 0.0);
  vec3 sunC = uCloudSun * smoothstep(-0.032, 0.012, uSunDir.y + 0.02 * twv * (1.0 - smoothstep(0.0, 0.3, vy)));
  float side = clamp(0.5 - dot(gr, sH) * 0.022, 0.0, 1.0);
  float sy = max(uSunDir.y, 0.0), low = 1.0 - smoothstep(0.03, 0.3, sy);
  float tr = exp(-tk * mix(2.4, 1.2, low)) * mix(0.45, 1.35, side);
  float hg = 0.04 + 0.4 * pow(mu, 8.0) + 1.3 * pow(mu, 60.0);
  vec3 amb = mix(vec3(dot(skyC, lw)), skyC, 0.55) + mix(vec3(0.004, 0.005, 0.009), vec3(0.05, 0.055, 0.065), uDayF);
  vec3 cc = amb * (0.95 - 0.4 * tk) + sunC * (tr * 0.38 + hg * (1.0 - tk) * 0.6);
  cc += sunC * low * (1.0 - 0.6 * tk) * (0.25 + 0.5 * side) * 0.45;
  cc = mix(cc, cc * vec3(1.04, 0.82, 0.86) + vec3(0.1, 0.02, 0.06) * max(uDayF, 0.3), uSetF * 0.4);
  cc *= mix(1.0, 0.45, uCloudDark);
  cc += uCloudGlow * (0.55 + 0.45 * tk);   // a city's light on the cloud bases (zero unless a place sets it)
  cc += uFlash * vec3(0.9, 0.92, 1.0) * 1.5;
  // towards the horizon the clouds sink into the haze
  float hz = 1.0 - smoothstep(0.0, 0.22, vy);
  cc = mix(cc, skyC * 1.02, hz * 0.6);
  return vec4(cc, al * smoothstep(0.004, 0.06, vy));
}
// cirrus: thin ice cloud about 8 km up, combed into fibres by the wind; the fibres bend and change direction from patch to patch
// (a domain warp and a slowly turning comb), and the layer still catches the sun a few degrees after sunset
vec3 skyCirrus(vec3 v, vec3 c, bool hq){
  float amt = uCirrus * clamp(0.38 + uCloud * 0.5, 0.0, 0.8) * (1.0 - uCloudDark) * (1.0 - smoothstep(0.55, 0.9, uCloud));
  float vy = max(v.y, 0.0);
  vec2 pc = v.xz / (vy + 0.05) * 0.16 + uCloudOff * 0.4;   // v136: at the pace of the cloud below (it ran 3.5 times as fast), so one wind moves the headset's whole cached sky
  vec2 uvW = pc * 0.06 + 0.23;
#ifdef SKY_D
  vec2 wx = dFdx(uvW), wy = dFdy(uvW);
#else
  vec2 wx = vec2(0.0), wy = vec2(0.0);
#endif
  if (amt < 0.002) return c;
  vec4 W = CNT(uvW, wx, wy); float wa = W.a, wb = W.r * 0.8 + 0.1, m = CNT(uvW * 0.43 + 0.41, wx * 0.43, wy * 0.43).r;
  pc += (vec2(wa, wb) - 0.5) * 2.2;
  float ang = 0.6 + (wa - wb) * 2.4; vec2 wd = vec2(cos(ang), sin(ang));
  vec2 q = vec2(dot(pc, wd), dot(pc, vec2(-wd.y, wd.x)));
  vec2 uvC = vec2(q.x * 0.33, q.y * 1.15) + 0.17;
#ifdef SKY_D
  vec2 gx = dFdx(uvC), gy = dFdy(uvC);   // before the branch below: derivatives are only defined in uniform control flow
  if (m < 0.3) return c;
#else
  vec2 gx = vec2(0.0), gy = vec2(0.0);
#endif
  float c1 = CNT(uvC, gx, gy).a, c2 = hq ? CNT(uvC * vec2(2.3, 2.9) + 0.6, gx * vec2(2.3, 2.9), gy * vec2(2.3, 2.9)).a : 0.5;
  float f = c1 * 0.7 + c2 * 0.3;
  float d = smoothstep(0.5, 0.74, f) * (0.55 + 0.45 * smoothstep(0.6, 0.8, f)) * smoothstep(0.3, 0.6, m) * amt * smoothstep(0.0, 0.14, vy);
  float mu = max(dot(v, uSunDir), 0.0); vec3 lw = vec3(0.2126, 0.7152, 0.0722);
  vec3 cl = uCloudSun * (0.32 + 0.5 * pow(mu, 5.0)) + mix(vec3(dot(c, lw)), c, 0.5) * 0.9 + vec3(0.015, 0.016, 0.02) * uDayF;
  return mix(c, cl, d * 0.72);
}
// the moon's face (v67): highlands, the maria as ragged soft ellipses where they really lie (as seen from the northern hemisphere),
// and the bright young craters with Tycho's rays
float moonAlb(vec2 q){
  float m=0.0;
  m+=smoothstep(1.15,0.3,length((q-vec2(-0.35,0.45))/vec2(0.360,0.312))); m+=smoothstep(1.15,0.3,length((q-vec2(0.2,0.42))/vec2(0.204,0.192)));
  m+=smoothstep(1.15,0.3,length((q-vec2(0.36,0.12))/vec2(0.252,0.204))); m+=smoothstep(1.15,0.3,length((q-vec2(0.7,0.3))/vec2(0.132,0.108)));
  m+=smoothstep(1.15,0.3,length((q-vec2(0.6,-0.14))/vec2(0.144,0.192))); m+=smoothstep(1.15,0.3,length((q-vec2(0.42,-0.3))/vec2(0.108,0.096)));
  m+=smoothstep(1.15,0.3,length((q-vec2(-0.62,0.05))/vec2(0.33,0.52))); m+=smoothstep(1.15,0.3,length((q-vec2(-0.18,-0.36))/vec2(0.204,0.156)));
  m+=smoothstep(1.15,0.3,length((q-vec2(-0.52,-0.4))/vec2(0.108,0.096))); m+=smoothstep(1.15,0.3,length((q-vec2(0.02,0.76))/vec2(0.504,0.084)));
  m+=smoothstep(1.15,0.3,length((q-vec2(0.04,0.24))/vec2(0.096,0.072)));
  m=clamp(m,0.0,1.0); m=clamp(m+(vn(q*7.0+3.0)-0.5)*2.0*m*(1.0-m),0.0,1.0);
  float a=mix(0.98,0.6,m)*(0.9+0.2*vn(q*13.0+1.7))+(vn(q*42.0)-0.5)*0.07;
  vec2 ty=q-vec2(-0.12,-0.72); float rt=length(ty);
  a+=0.35*exp(-rt*rt*900.0)+0.13*exp(-rt*2.4)*pow(abs(sin(atan(ty.y,ty.x)*7.0+1.3)),12.0)*smoothstep(0.05,0.12,rt);
  vec2 c1=q-vec2(-0.32,0.17), c2=q-vec2(-0.6,0.12), c3=q-vec2(-0.72,0.38);
  a+=0.3*exp(-dot(c1,c1)*1400.0)+0.25*exp(-dot(c2,c2)*2500.0)+0.45*exp(-dot(c3,c3)*4000.0);
  return a;
}
vec3 skyNight(vec3 c, vec3 v, vec3 dvx, vec3 dvy, float pfw){
  if(uNightF>0.01&&v.y>0.0){
    // the Milky Way's plane (pole uGalPole): sb is the sine of the galactic latitude, gq a point round the galactic equator
    // v67: the stars and the Milky Way live in the celestial frame (uCel turns the view into RA/Dec for this place, date and hour),
    // so the sky wheels round the pole through the night and the real constellations stand where they are
    vec3 vc=uCel*v, dvxc=uCel*dvx, dvyc=uCel*dvy;
    vec3 gp=normalize(uGalPole); float sb=dot(vc,gp); vec3 ga=normalize(cross(gp,vec3(0.0,0.0,1.0))+vec3(1e-4)); vec3 gb=cross(gp,ga); vec2 gq=vec2(dot(vc,ga),dot(vc,gb)); float band=exp(-sb*sb*30.0);
    // the faint field (v48/v56): random points on a grid over the six faces of a cube, at least about a pixel wide whatever the pixel's
    // size (pfw), fading where the lenses' low-resolution edges would make them spill out of their cells. v67: magnitudes 6 to about 2.8
    // (they were all bright), the bright stars come from the real catalogue below
    vec3 av=abs(vc); vec2 fu; float fid;
    if(av.x>=av.y&&av.x>=av.z){fu=vc.zy/av.x;fid=1.0+step(vc.x,0.0);} else if(av.y>=av.z){fu=vc.xz/av.y;fid=3.0+step(vc.y,0.0);} else {fu=vc.xy/av.z;fid=5.0+step(vc.z,0.0);}
    vec2 g=fu*100.0; float rpc=0.00785/(1.0+0.6*dot(fu,fu)); vec2 id=floor(g); vec2 io=id+vec2(fid*37.0,-fid*23.0); float h=h21(io); float thr=0.035+0.07*band*min(uMwK,1.0); float u=h/thr;
    vec2 sp=id+0.25+0.5*vec2(h21(io+3.1),h21(io+7.3)); float d=length(g-sp)*rpc;
    float sw0=0.00045, swp=max(sw0,pfw*0.62), sw=min(swp,rpc*0.11), px=(0.0011*0.0011)/(swp*swp);
    float tw=0.85+0.15*sin(uTime*(2.0+u*9.0)+h*500.0)*(1.0-0.6*v.y); vec3 tint=mix(vec3(0.72,0.82,1.0),vec3(1.0,0.84,0.66),h21(io+11.1));
    vec3 st=tint*exp(-d*d/(sw*sw))*min(0.012*pow(max(u,1e-4),-0.88),0.23)*tw*step(h,thr)*px;
    // the bright stars: one per cell from uStarTex (offset in the cell, magnitude, colour index), twinkling more near the horizon
    vec4 rs=texture2D(uStarTex,vec2(((fid-1.0)*200.0+id.x+100.5)/1200.0,(id.y+100.5)/200.0)); float rc=rs.b*255.0;
    vec2 rsp=id+0.15+0.7*rs.rg; float rd=length(g-rsp)*rpc, rmag=(rc-1.0)/40.0-1.5, rbv=rs.a*2.4-0.4, tb=clamp((rbv+0.3)/1.9,0.0,1.0);
    vec3 rt=mix(mix(vec3(0.66,0.75,1.0),vec3(0.94,0.95,1.0),smoothstep(0.0,0.3,tb)),vec3(1.0,0.7,0.46),smoothstep(0.35,1.0,tb));
    float rtw=1.0+(0.12+0.4*(1.0-smoothstep(0.04,0.45,v.y)))*sin(uTime*(9.0+5.0*h21(io+5.5))+h21(io+2.2)*60.0)*sin(uTime*3.7+h21(io+9.1)*40.0);
    float rsw=min(swp*mix(1.0,1.6,smoothstep(1.5,-1.0,rmag)),rpc*0.11);
    st+=rt*exp(-rd*rd/(rsw*rsw))*0.12*pow(10.0,-0.4*(rmag-3.5))*rtw*step(0.5,rc)*px*mix(1.0,0.55,smoothstep(1.5,-1.0,rmag));
    st+=rt*exp(-rd*rd/(16.0*rsw*rsw))*0.004*pow(10.0,-0.4*(rmag-1.0))*step(0.5,rc)*smoothstep(1.6,0.2,rmag);   // a soft glow round the brightest
    // the Milky Way's glow: mottled star clouds and a soft dust lane, from the cloud texture's fbm (smooth when magnified)
    vec2 mq=gq*0.55+vec2(sb*0.9,-sb*1.3)+0.13;
    // mq is linear in v, so its screen derivatives come from v's (taken above, outside this branch)
    vec2 mgx=vec2(0.55*dot(dvxc,ga)+0.9*dot(dvxc,gp),0.55*dot(dvxc,gb)-1.3*dot(dvxc,gp)), mgy=vec2(0.55*dot(dvyc,ga)+0.9*dot(dvyc,gp),0.55*dot(dvyc,gb)-1.3*dot(dvyc,gp));
    vec4 M1=CNT(mq,mgx,mgy); float cl=M1.a*0.55+CNT(mq*3.1+0.37,mgx*3.1,mgy*3.1).a*0.45; cl=clamp((cl-0.32)*1.9,0.0,1.0);
    float dust=smoothstep(0.38,0.62,M1.r)*exp(-pow((sb-0.01)*28.0,2.0))*0.6;
    float mw=(band*0.5+exp(-sb*sb*140.0)*0.5)*(0.3+0.9*cl)*(1.0-dust);
    c+=(st*uStarK*(1.0-0.75*smoothstep(0.18,0.0,v.y))+vec3(0.05,0.05,0.057)*mw*uMwK)*uNightF*smoothstep(-0.02,0.12,v.y);
    // the moon (v67): a little bigger than life, lit from the sun's real direction (so its phase follows where it stands from the sun),
    // the real maria and the bright rayed craters (Tycho, Copernicus, Kepler, Aristarchus), earthshine on the dark side of a crescent,
    // a soft edge about a pixel wide, and an aureole that grows with the phase
    float md=dot(v,uMoonDir); float mr=0.0078*uMoonSz;
    vec3 mx=normalize(cross(uMoonDir,vec3(0.0,1.0,0.0))); vec3 my=cross(mx,uMoonDir); vec3 Lm=normalize(vec3(dot(uSunDir,mx),dot(uSunDir,my),-dot(uSunDir,uMoonDir)));
    float phase=0.5+0.5*Lm.z;
    if(md>cos(mr*1.08)){ vec2 q=vec2(dot(v-uMoonDir,mx),dot(v-uMoonDir,my))/mr; float rq=length(q);
      float z=sqrt(max(0.0,1.0-min(dot(q,q),1.0))); vec3 n=vec3(q,z); float ndl=dot(n,Lm);
      float lit=smoothstep(-0.04,0.07,ndl)*(0.62+0.38*pow(max(ndl,0.0),0.3));
      float alb=moonAlb(q); float es=0.035*smoothstep(0.1,-0.7,Lm.z)*(1.0-lit);
      float edge=1.0-smoothstep(1.0-max(pfw/mr,0.03),1.0,rq);
      c=mix(c,c*0.15,edge*step(0.0,v.y)*0.9); c+=vec3(1.0,0.97,0.9)*(lit*alb*0.42+es*alb*vec3(0.8,0.88,1.0)*0.5)*edge*uNightF; }
    c+=vec3(0.45,0.5,0.62)*(pow(max(md,0.0),2400.0)*0.14+pow(max(md,0.0),70.0)*0.02)*uNightF*(0.25+0.75*phase)*smoothstep(0.8,1.0,length(vec2(dot(v-uMoonDir,mx),dot(v-uMoonDir,my))/mr));
  }
  return c;
}
vec3 skySun(vec3 c, vec3 v, float pfw, int mode){
  { vec3 sr=normalize(cross(uSunDir,vec3(0.0,1.0,0.0))); vec3 su=cross(sr,uSunDir); vec3 dv=v-uSunDir; vec2 q=vec2(dot(dv,sr),dot(dv,su));
    q.y/=mix(1.0,0.8,smoothstep(0.03,0.0,uSunDir.y)); float r=length(q)/uSunR;
    float aa=max(pfw/uSunR,0.1);   // the disc's edge is about a pixel wide
    float disc=(1.0-smoothstep(1.0-aa,1.0,r))*smoothstep(-0.003,0.002,v.y); float limb=1.0-0.4*(1.0-sqrt(max(0.0,1.0-r*r)));
    if(mode!=1){ c+=uSunCol*disc*limb*26.0; c+=uSunCol*exp(-r*0.55)*uSunGl*smoothstep(-0.004,0.003,v.y); }
    // crepuscular rays (v56): soft and only near a low sun, and only when there is cloud to cast them. The old ones (value noise of
    // the angle round the sun) reached right across the sky as straight wedges, all day long where the sun stays low (Lyngen).
    float lowS=smoothstep(0.2,0.02,uSunDir.y)*smoothstep(-0.07,-0.005,uSunDir.y);
    if(mode!=2&&lowS>0.0&&v.y>0.0){ float ang=atan(q.y,q.x+(q.x>=0.0?1e-4:-1e-4)); float sep=acos(clamp(dot(v,uSunDir),-1.0,1.0));
      float ray=smoothstep(0.35,0.75,vn(vec2(ang*7.0,1.0)+vec2(uCloudOff.x*3.0,0.0))*0.65+vn(vec2(ang*17.0,3.0))*0.35);
      c+=uSunCol*ray*exp(-sep*sep/0.05)*lowS*0.12*smoothstep(0.08,0.4,uCloud)*smoothstep(0.0,0.08,v.y); } }
  if(mode!=1) c+=vec3(1.0,0.96,0.88)*exp(-(1.0-dot(v,uPlanet))*3.0e5)*2.5*smoothstep(-0.03,-0.11,uSunDir.y)*step(0.0,v.y);
  return c;
}
// v120: a real night is deep blue, not black. The art skies only recolour the physical sky's light, which is nil once the sun is well down, so uDuskK (per place,
// 18_finish.js) adds a gradient of its own behind the stars and clouds: lighter at the horizon, and in everything that reflects the sky. 0 = no change
uniform float uDuskK; uniform vec3 uDuskH; uniform vec3 uDuskZ;
vec3 skyDusk(vec3 v){ float h=max(v.y,0.0); return (mix(uDuskH,uDuskZ,smoothstep(0.0,0.5,h))+uDuskH*exp(-h*9.0)*0.7)*uDuskK*(v.y<0.0?mix(1.0,0.4,clamp(-v.y*5.0,0.0,1.0)):1.0); }
vec3 skyFull(vec3 v, bool hq){
  vec3 c=skyBase(v);
  if(v.y<0.0) c=mix(c,skyBase(vec3(v.x,0.0,v.z))*0.55,clamp(-v.y*5.0,0.0,1.0));
  c+=skyDusk(v);
  vec3 skyC=c;
#ifdef SKY_D
  vec3 dvx=dFdx(v), dvy=dFdy(v);
  float pfw=max(length(abs(dvx)+abs(dvy)),1e-5);   // the pixel's size in radians (bigger in a headset's foveated edges)
#else
  vec3 dvx=vec3(0.0), dvy=vec3(0.0); float pfw=0.0015;
#endif
  c=skyNight(c,v,dvx,dvy,pfw);
  c=skySun(c,v,pfw,0);
  c=skyCirrus(v,c,hq);
  vec4 cl=skyClouds(v,hq,skyC); c=mix(c,cl.rgb,cl.a);
  c+=uFlash*vec3(0.5,0.55,0.7)*0.4;
  return c;
}
// v83: the headset's sky is read from a cube (SKYB) of everything soft (gradient, rays, cirrus, clouds; alpha = cloud cover),
// and only the sharp things (stars, moon, sun disc and glow, the planet) are worked out per pixel, behind the clouds
vec4 skyBg(vec3 v){
  vec3 c=skyBase(v);
  if(v.y<0.0) c=mix(c,skyBase(vec3(v.x,0.0,v.z))*0.55,clamp(-v.y*5.0,0.0,1.0));
  c+=skyDusk(v);
  vec3 skyC=c; c=skySun(c,v,0.0015,1); c=skyCirrus(v,c,true);
  vec4 cl=skyClouds(v,true,skyC); return vec4(mix(c,cl.rgb,cl.a),cl.a);
}
`;
// v136: where in a cached sky (SKYB) the cloud now seen along v was: d is the drift on skyClouds' plane, v.xz / (v.y + 0.12). None at the horizon and below
const GLSL_SKYWARP = 'vec3 skyWarp(vec3 v, vec2 d){ if(v.y<=0.0) return v; vec2 q=v.xz/(v.y+0.12)+d*smoothstep(0.0,0.1,v.y); float n=dot(q,q), y=(sqrt(1.0+0.9856*n)-0.12*n)/(1.0+n); return vec3(q.x*(y+0.12),y,q.y*(y+0.12)); }\n';
// v82: water reflects the sky from a small cube (SKYC: 256 a face, half-float, one face redrawn per frame) instead of
// working out the whole sky (sun, moon, stars, cirrus, clouds) again in every water pixel: the cost map put each sea at
// about the sky's own cost. uSkyC 0 (no WebGL2 / half-float targets) keeps the old per-pixel sky.
const GLSL_SKYR = 'uniform samplerCube tSkyC; uniform float uSkyC;\nvec3 skyR(vec3 R){ if (uSkyC > 0.5) return textureCube(tSkyC, R).rgb; return skyFull(R, false); }\n';
// JS replica of skyBase at the horizon (for haze colour)
function skyBaseJS(vx, vz) {
  const u = SHU; const sd = u.uSunDir.value, sc = u.uSunCol.value;
  const day = u.uDayF.value, set = u.uSetF.value;
  let hl = Math.hypot(sd.x, sd.z) || 1, vl = Math.hypot(vx, vz) || 1;
  const tw = ((sd.x / hl) * (vx / vl) + (sd.z / hl) * (vz / vl)) * 0.5 + 0.5;
  let hor = [lerp(0.0055, 0.5, day), lerp(0.008, 0.63, day), lerp(0.018, 0.8, day)];
  const p = Math.pow(tw, 2.5), sm = Math.max(day, 0.22);
  const setH = [lerp(0.3, 1.35, p) * sm, lerp(0.16, 0.5, p) * sm, lerp(0.32, 0.14, p) * sm];
  hor = [lerp(hor[0], setH[0], set), lerp(hor[1], setH[1], set), lerp(hor[2], setH[2], set)];
  const k = set * Math.pow(tw, 1.5) * 0.45 * Math.max(day, 0.18);
  hor[0] += 0.85 * k; hor[1] += 0.32 * k; hor[2] += 0.38 * k;
  const mu = Math.max(0, (vx * sd.x + vz * sd.z) / vl), gl = (Math.pow(mu, 6) * 0.065 + Math.pow(mu, 48) * 0.22) * (0.35 + 0.65 * set) * (1 - u.uCloud.value * 0.55);
  hor[0] += sc.r * gl; hor[1] += sc.g * gl; hor[2] += sc.b * gl;
  const g = hor[0] * 0.3 + hor[1] * 0.5 + hor[2] * 0.2, cd = u.uCloudDark.value * 0.65;
  return [lerp(hor[0], g * 0.74, cd), lerp(hor[1], g * 0.77, cd), lerp(hor[2], g * 0.8, cd)];
}
// ---------- shared material patch ----------
// Parallax relief (v68, after ChatGPT's graphics lab P5): patchStd(mat, { pom: { h: heightTexture (R = height, 1 = top), d: depth in metres } }).
// The view ray is followed into the height field (8 layers, then interpolated between the last two), using the screen-derivative
// tangent frame three's normal maps already use, so it needs no tangents and is right per eye. Every map (colour, normal, roughness)
// is read at the displaced UV with the undisplaced UV's gradients (no mip pops at the steps). It fades out where a texel gets smaller
// than about a third of a pixel and at grazing angles; uPom (the Surface depth switch) turns it off without a recompile. WebGL2 only.
function pomOn(v) {
  if (window.__pom === undefined) { let on = true; try { on = localStorage.getItem('places-pom') !== 'off'; } catch (e) { } window.__pom = on; }
  if (v !== undefined) { window.__pom = !!v; try { localStorage.setItem('places-pom', v ? 'on' : 'off'); } catch (e) { } }
  if (SHU.uPom) SHU.uPom.value = window.__pom ? 1 : 0; return window.__pom;
}
const GLSL_POM_PRE = `
vec2 pUv = vUv; vec2 pGx = dFdx(vUv), pGy = dFdy(vUv); float pAO = 0.0;
{ vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition), Nv = normalize(vNormal), V = normalize(vViewPosition);
  vec3 Tg = cross(q1, Nv) * pGx.x + cross(Nv, q0) * pGy.x, Bg = cross(q1, Nv) * pGx.y + cross(Nv, q0) * pGy.y;
  float Dd = dot(Nv, cross(q0, q1)), vn = dot(V, Nv), tx = max(length(pGx), length(pGy)) * uPomTS;
  float pk = uPom * uPomD * (1.0 - smoothstep(1.5, 4.0, tx)) * smoothstep(0.1, 0.3, vn) * step(1e-24, abs(Dd));
  vec2 dU = -vec2(dot(Tg, V), dot(Bg, V)) / ((abs(Dd) < 1e-24 ? 1.0 : Dd) * max(vn, 0.1)) * pk;
  if (pk > 1e-6) {
    float L = 0.0; vec2 uvC = vUv; float hC = 1.0 - textureGrad(tPomH, uvC, pGx, pGy).r; vec2 uvP = uvC; float hP = hC, LP = 0.0;
    for (int i = 0; i < 8; i++) { if (L >= hC) break; uvP = uvC; hP = hC; LP = L; L += 0.125; uvC = vUv + dU * L; hC = 1.0 - textureGrad(tPomH, uvC, pGx, pGy).r; }
    float aft = hC - L, bef = hP - LP, w = clamp(aft / min(aft - bef, -1e-5), 0.0, 1.0); pUv = mix(uvC, uvP, w); pAO = mix(hC, hP, w) * pk / uPomD;
  } }
#define vUv pUv
#undef texture2D
#define texture2D(s, c) textureGrad(s, c, pGx, pGy)
`;
const PATCH_FRAG_PARS = `
varying vec3 vWPos;
uniform sampler2D uSite; uniform vec4 uSiteRect; uniform sampler2D uLightMap; uniform vec4 uLightOn;
uniform float uLite; uniform float uCoverAmb; uniform float uCoverSpec; uniform float uWet; uniform vec3 uPoolCol; uniform vec3 uPT0; uniform vec3 uPT1; uniform vec3 uPT2; uniform vec3 uPT3;
uniform float uHazeY0; uniform float uHazeK; uniform float uHazeInt; uniform vec3 uHazeCol; uniform vec3 uHazeSun; uniform float uHazeDen; uniform float uHazeMul; uniform float uHazeSunAmt; uniform vec3 uSunDir; uniform float uTime; uniform vec3 uBounce; uniform vec3 uSunCol;
`;
const PATCH_SITE = `
vec2 sUV=(vWPos.xz-uSiteRect.xy)*uSiteRect.zw;
float inSite=step(0.0,sUV.x)*step(sUV.x,1.0)*step(0.0,sUV.y)*step(sUV.y,1.0);
vec4 siteS=texture2D(uSite,clamp(sUV,0.0,1.0));
float hab=vWPos.y-(siteS.b*6.0-1.0);
float aoK=inSite*(1.0-smoothstep(0.02,0.8,hab));
float covK=inSite*siteS.g*step(vWPos.y,siteS.a*8.0-0.04);
`;
const PATCH_WET = `
{ float wetK=uWet*(1.0-covK); diffuseColor.rgb*=1.0-0.3*wetK; roughnessFactor=mix(roughnessFactor,roughnessFactor*0.3+0.05,wetK); }
`;
const PATCH_LIGHT = `
{ vec3 wnS=inverseTransformDirection(geometry.normal,viewMatrix);
  float aoS=mix(1.0,siteS.r,aoK*(1.0-step(0.06,hab)*smoothstep(0.55,0.85,wnS.y)));
  float covL=covK;
  if(wnS.y<-0.2&&vWPos.y<siteS.a*8.0+0.3) covL=inSite*siteS.g;
  float cA=mix(1.0,uCoverAmb,covL), cS=mix(1.0,uCoverSpec,covL);
  float underF=inSite*smoothstep(-0.08,-0.3,hab);
  irradiance*=aoS*cA*(1.0-0.72*underF); iblIrradiance*=aoS*cA*(1.0-0.72*underF); radiance*=aoS*cS*(1.0-0.6*underF);
  irradiance+=uBounce*covL*(0.55+0.45*max(-wnS.y,0.0))*3.14159;
  if(dot(uLightOn,vec4(1.0))>0.0){ vec4 lp=texture2D(uLightMap,clamp(sUV,0.0,1.0));   // v84: only read when a light group is on (uniform test)
  vec4 pw=lp*uLightOn*inSite*(1.0-smoothstep(0.8,3.6,hab)); irradiance+=uPoolCol*1.1*(pw.r*uPT0+pw.g*uPT1+pw.b*uPT2+pw.a*uPT3); } }
`;
const PATCH_HAZE = `
{ vec3 vd=vWPos-cameraPosition; float dist=length(vd);
  if(dist*uHazeDen*uHazeMul>0.0006){ vd/=max(dist,1e-3);   // v84: no haze maths where it can't reach 0.06 % (rooms, terraces)
  float hf=exp(-max(vWPos.y-uHazeY0,0.0)*uHazeK);
  if(uHazeInt>0.5){ float ha=max(cameraPosition.y-uHazeY0,0.0), hb=max(vWPos.y-uHazeY0,0.0), dh=hb-ha; hf=abs(dh)>1.0?(exp(-uHazeK*ha)-exp(-uHazeK*hb))/(uHazeK*dh):exp(-uHazeK*hb); }
  float fogA=1.0-exp(-dist*uHazeDen*uHazeMul*hf);
  if(fogA>0.0004){ float sa=pow(max(dot(normalize(vd.xz+vec2(1e-5)),normalize(uSunDir.xz+vec2(1e-5))),0.0),5.0)*uHazeSunAmt;
  vec3 hc=mix(uHazeCol,uHazeSun,sa);
  #ifdef TONE_MAPPING
  hc=toneMapping(hc);
  #endif
  hc=linearToOutputTexel(vec4(hc,1.0)).rgb;
  gl_FragColor.rgb=mix(gl_FragColor.rgb,hc,fogA); } } }
`;
const WIND_PARS = `uniform float uTime; uniform vec2 uWind; uniform float uWindStr;\n`;
const WIND_CODE = {
  palm: `{ float ph=aPhase; float t=uTime; vec3 wd=normalize(vec3(uWind.x,0.0,uWind.y));
  float gust=0.65+0.35*sin(t*0.35+ph*0.3)*sin(t*0.13+1.7);
  float sway=(sin(t*0.9+ph)*0.6+sin(t*1.7+ph*1.3)*0.25)*uWindStr*gust;
  transformed+=wd*(0.22*sway+0.10*uWindStr)*aWind.x;
  float fl=sin(t*3.1+ph*2.0+position.x*0.5+position.z*0.5)*0.10+sin(t*5.3+ph+position.y*0.7)*0.045;
  transformed+=(wd*(0.30*sway+0.12*uWindStr)+vec3(fl*0.5,fl*1.4,-fl*0.5))*aWind.y*uWindStr*gust; }`,
  inst: `{ vec3 ip=vec3(0.0);
  #ifdef USE_INSTANCING
  ip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);
  #endif
  float ph=dot(ip.xz,vec2(0.37,0.21)); float t=uTime; float w=max(position.y,0.0);
  float s=(sin(t*1.3+ph)*0.05+sin(t*3.7+ph*2.0+position.x*3.0)*0.025)*uWindStr;
  transformed.x+=s*w*(uWind.x+0.4); transformed.z+=s*w*uWind.y; transformed.y+=sin(t*2.9+ph+position.z*4.0)*0.012*w*uWindStr; }`
};
const PATCH_CANYON = `
{ float cyK = mix(1.0, 0.8 + 0.2 * smoothstep(0.5, 17.0, vWPos.y), uCanyon);
#if defined( RE_IndirectDiffuse )
  irradiance *= cyK; iblIrradiance *= cyK;
#endif
#if defined( RE_IndirectSpecular )
  radiance *= mix(1.0, cyK, 0.5);
#endif
}
`;
const NOISE_P = `float hP(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnP(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hP(i), hP(i + vec2(1.0, 0.0)), f.x), mix(hP(i + vec2(0.0, 1.0)), hP(i + vec2(1.0, 1.0)), f.x), f.y); }
`;
// ---------- cut-out textures with their own mip chain (v32b) ----------
// The GPU's own mips average a cut-out's alpha towards nothing (so distant leaves thin out and fizz under an alpha test)
// and mix the colour of the empty background into the edges (pale or dark fringes, whole pale blocks far away). This
// builds the chain on the CPU instead: colour is averaged by alpha (premultiplied) and pushed outwards into the empty
// texels, and each level's alpha is rescaled so the share of texels above the cut-off stays what it is at full size.
function alphaMipTex(src, thr, like, cap) {
  const im = src && (src.isTexture ? src.image : src); if (!im || !im.width || !im.height) return src && src.isTexture ? src : null;
  const P2 = n => Math.max(1, Math.min(cap || 1024, Math.pow(2, Math.round(Math.log2(n))))), W = P2(im.width), H = P2(im.height);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(im, 0, 0, W, H);
  const src8 = cx.getImageData(0, 0, W, H).data, flip = !like || like.flipY !== false;
  const L = [{ w: W, h: H, p: new Float32Array(W * H * 4) }];
  for (let y = 0; y < H; y++) { const sy = flip ? H - 1 - y : y; for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, j = (sy * W + x) * 4, a = src8[j + 3] / 255; L[0].p[i] = src8[j] / 255 * a; L[0].p[i + 1] = src8[j + 1] / 255 * a; L[0].p[i + 2] = src8[j + 2] / 255 * a; L[0].p[i + 3] = a; } }
  while (L[L.length - 1].w > 1 || L[L.length - 1].h > 1) { const s = L[L.length - 1], w = Math.max(1, s.w >> 1), h = Math.max(1, s.h >> 1), p = new Float32Array(w * h * 4), fx = s.w > 1 ? 2 : 1, fy = s.h > 1 ? 2 : 1, k = 1 / (fx * fy);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; for (let dy = 0; dy < fy; dy++) for (let dx = 0; dx < fx; dx++) { const q = ((y * fy + dy) * s.w + x * fx + dx) * 4; p[o] += s.p[q] * k; p[o + 1] += s.p[q + 1] * k; p[o + 2] += s.p[q + 2] * k; p[o + 3] += s.p[q + 3] * k; } }
    L.push({ w, h, p }); }
  // colour: un-premultiply where there is coverage, otherwise take the (already filled) coarser level's colour
  for (let l = L.length - 1; l >= 0; l--) { const s = L[l], c = new Float32Array(s.w * s.h * 3), up = L[l + 1];
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = y * s.w + x, a = s.p[i * 4 + 3]; let r, g, b;
      if (up) { const j = Math.min(up.h - 1, y >> 1) * up.w + Math.min(up.w - 1, x >> 1); r = up.c[j * 3]; g = up.c[j * 3 + 1]; b = up.c[j * 3 + 2]; } else { r = g = b = 0.5; }
      if (a > 1e-4) { const t = Math.min(1, a * 8); r = r * (1 - t) + s.p[i * 4] / a * t; g = g * (1 - t) + s.p[i * 4 + 1] / a * t; b = b * (1 - t) + s.p[i * 4 + 2] / a * t; }
      c[i * 3] = r; c[i * 3 + 1] = g; c[i * 3 + 2] = b; }
    s.c = c; }
  // alpha: keep the coverage above the cut-off constant down the chain
  const cov = (s, k) => { let n = 0; for (let i = 3; i < s.p.length; i += 4) if (s.p[i] * k > thr) n++; return n / (s.w * s.h); }, c0 = cov(L[0], 1);
  const mips = L.map((s, l) => { let k = 1; if (l > 0 && c0 > 0) { let lo = 0.25, hi = 8; for (let it = 0; it < 14; it++) { const m = (lo + hi) / 2; if (cov(s, m) < c0) lo = m; else hi = m; } k = (lo + hi) / 2; }
    const d = new Uint8Array(s.w * s.h * 4); for (let i = 0, n = s.w * s.h; i < n; i++) { d[i * 4] = Math.round(s.c[i * 3] * 255); d[i * 4 + 1] = Math.round(s.c[i * 3 + 1] * 255); d[i * 4 + 2] = Math.round(s.c[i * 3 + 2] * 255); d[i * 4 + 3] = Math.round(Math.min(1, s.p[i * 4 + 3] * k) * 255); }
    return { data: d, width: s.w, height: s.h }; });
  const t = new THREE.DataTexture(mips[0].data, W, H, THREE.RGBAFormat); t.mipmaps = mips; t.generateMipmaps = false;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.encoding = THREE.sRGBEncoding; t.anisotropy = Math.min(8, MAXANISO || 4);
  if (like && like.isTexture) { t.wrapS = like.wrapS; t.wrapT = like.wrapT; t.repeat.copy(like.repeat); t.offset.copy(like.offset); t.rotation = like.rotation; t.center.copy(like.center); t.matrixAutoUpdate = like.matrixAutoUpdate; if (!like.matrixAutoUpdate) t.matrix.copy(like.matrix); }
  else t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.needsUpdate = true; return t;
}
function patchStd(mat, opt) {
  if (!SHU.uHazeMul) SHU.uHazeMul = { value: 1 };
  if (!SHU.uCanyon) { SHU.uCanyon = { value: 0 }; SHU.uYOff = { value: 0 }; }
  opt = opt || {};
  // a2c (v31b): alpha-to-coverage for leaves. Alpha-tested foliage shimmers badly in a headset (every leaf edge is a hard
  // on/off per pixel, and the head never keeps still); this keeps the alpha up through the mips and sharpens it to a
  // one-pixel ramp that the MSAA samples turn into a clean edge. Where there is no MSAA it behaves like the old test.
  if (opt.a2c && !mat.userData.at0) { mat.userData.at0 = mat.alphaTest || 0.45; mat.alphaTest = 0.02; mat.alphaToCoverage = true; mat.extensions = Object.assign(mat.extensions || {}, { derivatives: true });
    if (mat.map && !mat.map.isDataTexture) { const nt = alphaMipTex(mat.map, mat.userData.at0, mat.map); if (nt) mat.map = nt; } }
  const pom = opt.pom && opt.pom.h && renderer && renderer.capabilities && renderer.capabilities.isWebGL2 ? opt.pom : null; if (pom) { if (!SHU.uPom) SHU.uPom = { value: 1 }; pomOn(); }
  const opt0 = opt;
  mat.onBeforeCompile = (sh) => { const opt = window.__noPlace ? { key: opt0.key, noWet: opt0.noWet, a2c: opt0.a2c } : opt0;
    for (const k in SHU) sh.uniforms[k] = SHU[k];
    if (pom) { sh.uniforms.tPomH = { value: pom.h }; sh.uniforms.uPomD = { value: pom.d }; sh.uniforms.uPomTS = { value: pom.h.image ? pom.h.image.width : 512 }; }
    if (opt.extraUniforms) for (const k in opt.extraUniforms) sh.uniforms[k] = opt.extraUniforms[k];
    let vs = 'varying vec3 vWPos;\nuniform float uYOff;\n' + (opt.wind ? WIND_PARS + (opt.wind === 'palm' ? 'attribute vec2 aWind; attribute float aPhase;\n' : '') : '') + (opt.vertPars || '') + sh.vertexShader;
    if (opt.wind) vs = vs.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + WIND_CODE[opt.wind]);
    if (opt.vertMain) vs = vs.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + opt.vertMain);
    if (opt.afterProject) vs = vs.replace('#include <project_vertex>', '#include <project_vertex>\n' + opt.afterProject);
    vs = vs.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n{vec4 bw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nbw=instanceMatrix*bw;\n#endif\nvWPos=(modelMatrix*bw).xyz+vec3(0.0,uYOff,0.0);}');
    sh.vertexShader = vs;
    const W = window, rooms = typeof LOC !== 'undefined' && LOC && LOC.rooms && !W.__noRooms;   // W.__no*: costab.py's switches (what each part costs)
    let fs = (rooms ? '#define ROOMS\n' : '') + 'uniform float uCanyon; uniform float uYOff;\n' + PATCH_FRAG_PARS + (rooms ? GLSL_ROOMS_PARS : '') + (opt.fragPars || '') + sh.fragmentShader;
    if (pom) { fs = 'uniform sampler2D tPomH; uniform float uPomD; uniform float uPomTS; uniform float uPom;\n' + fs; fs = fs.replace('#include <map_fragment>', GLSL_POM_PRE + '#include <map_fragment>\ndiffuseColor.rgb *= 1.0 - ' + (pom.ao || 0.2).toFixed(3) + ' * pAO;');
      fs = fs.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n#undef texture2D\n#define texture2D texture\n'); }
    if (opt.afterMap) fs = fs.replace('#include <map_fragment>', '#include <map_fragment>\n' + opt.afterMap);
    if (opt.afterRough) fs = fs.replace('#include <metalnessmap_fragment>', opt.afterRough + '\n#include <metalnessmap_fragment>');
    // specular anti-aliasing (R&D v59): Toksvig from the normal map's own mip (the averaged normal shortens where its bumps go below
    // a pixel) plus the geometric term from the shading normal's screen derivatives. Both widen the highlight where detail is too fine
    // to show, instead of letting it sparkle as the head moves. Opt out with noSpecAA.
    // v84: it reads the normal map's texel the normal map step already fetched (mapN) instead of fetching it again
    if (!opt.noSpecAA && !window.__noSpecAA) fs = fs.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n#if defined( TANGENTSPACE_NORMALMAP ) && defined( USE_UV ) && !defined( FLAT_SHADED )\n{ vec3 tnA = mapN / vec3(normalScale, 1.0); float La = clamp(length(tnA), 0.05, 1.0), tvar = (1.0 - La) / La * normalScale.x * normalScale.x;\n  vec3 nG = normalize(vNormal), dnx = dFdx(nG), dny = dFdy(nG); float gvar = min(2.0 * max(dot(dnx, dnx), dot(dny, dny)), 0.18);\n  roughnessFactor = sqrt(clamp(roughnessFactor * roughnessFactor + tvar * 0.5 + gvar, 0.0, 1.0)); }\n#endif');
    if (opt.afterEmissive) fs = fs.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + opt.afterEmissive);
    fs = fs.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + (W.__noSite ? 'vec2 sUV=vec2(0.0); float inSite=0.0; vec4 siteS=vec4(1.0,0.0,0.0,1.0); float hab=9.0; float aoK=0.0; float covK=0.0;' : PATCH_SITE));
    if (opt.mapFrag) fs = fs.replace('#include <map_fragment>', opt.mapFrag);
    // the mips keep their coverage (alphaMipTex), so the alpha only needs sharpening to a one-pixel ramp for alpha-to-coverage
    if (opt.a2c) fs = fs.replace('#include <alphatest_fragment>', '{ float aa = diffuseColor.a; diffuseColor.a = clamp((aa - ' + mat.userData.at0.toFixed(3) + ') / max(fwidth(aa), 1e-4) + 0.5, 0.0, 1.0); }\n#include <alphatest_fragment>');
    if (opt.roughFrag) fs = fs.replace('#include <roughnessmap_fragment>', opt.roughFrag);
    if (opt.normalFrag) fs = fs.replace('vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0;', opt.normalFrag);
    if (opt.afterNormal) fs = fs.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + opt.afterNormal);
    if (!opt.noWet) fs = fs.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + PATCH_WET);
    if (rmBoxOn(mat)) fs = fs.replace('#include <envmap_physical_pars_fragment>', rmBoxChunk());
    fs = fs.replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n' + (W.__noSite ? '' : PATCH_LIGHT) + PATCH_CANYON + (rooms ? GLSL_ROOMS : ''));
    if (opt.trans) fs = fs.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{ vec3 Vw=normalize(vWPos-cameraPosition); float bl=pow(max(dot(Vw,uSunDir),0.0),3.0)*smoothstep(-0.03,0.06,uSunDir.y); reflectedLight.directDiffuse+=diffuseColor.rgb*uSunCol*bl*' + opt.trans.toFixed(2) + '*(1.0-covK*0.75); }');
    fs = fs.replace('#include <tonemapping_fragment>', '{ vec3 cc = gl_FragColor.rgb; gl_FragColor.rgb = vec3(cc.r >= 0.0 && cc.r < 32.0 ? cc.r : (cc.r >= 32.0 ? 32.0 : 0.0), cc.g >= 0.0 && cc.g < 32.0 ? cc.g : (cc.g >= 32.0 ? 32.0 : 0.0), cc.b >= 0.0 && cc.b < 32.0 ? cc.b : (cc.b >= 32.0 ? 32.0 : 0.0)); }\n#include <tonemapping_fragment>');
    fs = fs.replace('#include <fog_fragment>', W.__noHaze ? '' : PATCH_HAZE);
    // v84: in the headset the roughness map isn't read: the map's mean stands in (uRMean; about a tenth of a standard
    // material's per-pixel cost, and the variation it gives is lost at headset distances anyway)
    if (fs.indexOf('#include <roughnessmap_fragment>') >= 0) { const rm = mat.roughnessMap && mat.roughnessMap.userData && mat.roughnessMap.userData.mean; sh.uniforms.uRMean = { value: rm === undefined ? 0.8 : rm };
      fs = 'uniform float uRMean;\n' + fs.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness;\n#ifdef USE_ROUGHNESSMAP\nif (uLite < 0.5) { vec4 texelRoughness = texture2D( roughnessMap, vUv ); roughnessFactor *= texelRoughness.g; } else roughnessFactor *= uRMean;\n#endif'); }
    sh.fragmentShader = fs;
  };
  mat.customProgramCacheKey = () => 'bp' + (opt.key || '') + (opt.wind || '') + (opt.noWet ? 'n' : '') + (opt.a2c ? 'a' : '') + (typeof LOC !== 'undefined' && LOC && LOC.rooms ? 'R' : '') + (rmBoxOn(mat) ? 'B' : '') + (pom ? 'P' : '') + (window.__pk || '') + (LEAN.on && mat.envMap ? 'e' : '');
  return mat;
}
function patchDepthWind(mat, kind) {
  mat.onBeforeCompile = (sh) => {
    for (const k in SHU) sh.uniforms[k] = SHU[k];
    sh.vertexShader = WIND_PARS + (kind === 'palm' ? 'attribute vec2 aWind; attribute float aPhase;\n' : '') + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + WIND_CODE[kind]);
  };
  mat.customProgramCacheKey = () => 'dw' + kind;
  return mat;
}
function col(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }
function stdMat(name, o, popt) {
  const tile = o.tile; delete o.tile; const cast = o.cast; delete o.cast; const recv = o.receive; delete o.receive;
  if (o.color !== undefined && !(o.color instanceof THREE.Color)) o.color = col(o.color);
  const m = new THREE.MeshStandardMaterial(o); m.dithering = true; m.name = name; m.userData.tile = tile || 1; m.userData.cast = cast !== false; m.userData.receive = recv !== false;
  patchStd(m, popt); MATS[name] = m; return m;
}
function texMat(name, t, extra, popt) { const T = TEX[t]; if (!T) return null; return stdMat(name, Object.assign({ map: T.map, normalMap: T.normal, roughnessMap: T.rough, roughness: 1, metalness: 0 }, extra || {}), popt); }

function installGrade() {
  if (!SHU.uGradeN) SHU.uGradeN = { value: 0 };
  const src = THREE.ShaderChunk.tonemapping_pars_fragment; if (src.indexOf('gradeP') >= 0) return;
  const GR = `uniform float uGradeN; uniform float uGrOn; uniform vec3 uGrLift; uniform vec3 uGrGain; uniform vec3 uGrGam; uniform float uGrSat; uniform float uGrCon; uniform float uGrTame; uniform float uGrSoft;
// softer highlights (v93): light above 0.42 rolls off before ACES, and the graded picture meets white on a shoulder instead of a hard clip, so sunlit marble, linen and snow keep their texture. Two divisions a pixel. window.__tone = 1 gives the old curve
vec3 toneIn( vec3 c ) { float e = toneMappingExposure / 0.6; c = max( c * e, 0.0 ); vec3 d = max( c - 0.42, 0.0 ); return ( min( c, 0.42 ) + d / ( 1.0 + max( uGrSoft, 0.34 ) * d ) ) / e; }
vec3 toneOut( vec3 g ) { vec3 d = max( g - 0.86, 0.0 ); return min( g, 0.86 ) + d / ( 1.0 + 5.0 * d ); }
// v120: photographs of gilt, cedar, mahogany and plaster come out of the tiles far more orange than the real thing. uGrTame (per place, 18_finish.js) turns strong warm
// mid-tones down and nudges orange towards gold; reds keep their hue, bright skies and flames are left alone. 0 = no change
vec3 tameP( vec3 g ) { float mx = max( g.r, max( g.g, g.b ) ), mn = min( g.r, min( g.g, g.b ) ), l = dot( g, vec3( 0.2126, 0.7152, 0.0722 ) );
  float w = uGrTame * smoothstep( 0.0, 0.12, g.r - max( g.g, g.b ) ) * smoothstep( 0.42, 0.92, ( mx - mn ) / max( mx, 0.001 ) ) * ( 1.0 - smoothstep( 0.52, 0.72, l ) );
  vec3 r = mix( g, vec3( l ), 0.42 * w ); r.g += w * 0.16 * max( g.g - g.b, 0.0 ); return r; }
vec3 gradeP( vec3 c ) {
  c = max( c, 0.0 );
  if ( uGrOn > 0.5 ) { vec3 g = pow( c, vec3( 0.4545 ) ); g = g * uGrGain + uGrLift * ( 1.0 - g ); g = pow( max( g, 0.0 ), uGrGam ); g = ( g - 0.42 ) * uGrCon + 0.42;
    float gl = dot( g, vec3( 0.2126, 0.7152, 0.0722 ) ); float sa = length( g - vec3( gl ) ); g = mix( vec3( gl ), g, mix( uGrSat, 1.0 + ( uGrSat - 1.0 ) * 0.4, smoothstep( 0.12, 0.4, sa ) ) );
    if ( uGrTame > 0.0 ) g = tameP( g ); if ( uGrOn > 1.5 ) g = toneOut( g );
    return clamp( pow( max( g, 0.0 ), vec3( 2.2 ) ), 0.0, 1.0 ); }
  float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 dayM = mix( vec3( 0.95, 0.99, 1.05 ), vec3( 1.05, 1.0, 0.92 ), smoothstep( 0.05, 0.6, l ) );
  vec3 nightM = mix( vec3( 0.7, 0.86, 1.28 ), vec3( 1.16, 0.97, 0.76 ), smoothstep( 0.03, 0.32, l ) );
  c *= mix( dayM, nightM, uGradeN );
  float l2 = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ); c = mix( vec3( l2 ), c, mix( 1.12, 1.2, uGradeN ) );
  if ( uGrTame > 0.0 ) c = pow( tameP( pow( max( c, 0.0 ), vec3( 0.4545 ) ) ), vec3( 2.2 ) );
  c = c * 0.98 + 0.006; if ( uGrOn < - 1.5 ) c = pow( toneOut( pow( max( c, 0.0 ), vec3( 0.4545 ) ) ), vec3( 2.2 ) );
  return clamp( c, 0.0, 1.0 ); }
`, r2 = src.replace('vec3 ACESFilmicToneMapping( vec3 color ) {', GR + 'vec3 ACESFilmicToneMapping0( vec3 color ) {');
  if (r2 !== src) { THREE.ShaderChunk.tonemapping_pars_fragment = r2 + '\nvec3 ACESFilmicToneMapping( vec3 color ) { return gradeP( ACESFilmicToneMapping0( abs( uGrOn ) > 1.5 ? toneIn( color ) : color ) ); }\n'; if (typeof skyMat !== 'undefined' && skyMat) skyMat.needsUpdate = true; }
}
function makeMaterials() {
  installGrade();
  texMat('wood', 'wood', { tile: 1.0, normalScale: new THREE.Vector2(0.9, 0.9) });
  texMat('woodWarm', 'woodFine', { tile: 1.0, color: 0xf2e6d8 });
  texMat('woodDark', 'wood', { tile: 1.0, color: 0x8a7a68 });
  texMat('deck', 'deck', { tile: 1.2 });
  texMat('paintTurq', 'paintTurq', { tile: 1.0 });
  texMat('tiles', 'tiles', { tile: 1.28, normalScale: new THREE.Vector2(1.2, 1.2) });
  texMat('stucco', 'stucco', { tile: 2.0, vertexColors: true });
  for (const c of ['Blue', 'Green', 'Yellow', 'Red']) texMat('shut' + c, 'shut' + c, { tile: 1 });
  texMat('rattan', 'rattan', { tile: 0.25, side: THREE.DoubleSide });
  texMat('stripes', 'stripes', { tile: 1, side: THREE.DoubleSide }, { key: 'st', trans: 0.55 });
  texMat('cloth', 'cloth', { tile: 0.35, vertexColors: true });
  texMat('bark', 'bark', { tile: 1 }, {});
  texMat('barkPalm', 'bark', { tile: 1 }, { wind: 'palm', key: 'bp' });
  texMat('rock', 'rock', { tile: 5 });
  // Optional shared textures are generated only by places that use them.
  // Explicit null preserves the default untextured material without a Three.js warning.
  stdMat('frond', { map: TEX.frond || null, alphaTest: 0.42, side: THREE.DoubleSide, vertexColors: true, roughness: 0.72, tile: 1 }, { wind: 'palm', key: 'fr', trans: 0.9, a2c: true });
  stdMat('banana', { map: TEX.banana || null, alphaTest: 0.45, side: THREE.DoubleSide, vertexColors: true, roughness: 0.6, tile: 1 }, { wind: 'palm', key: 'ba', trans: 0.9, a2c: true });
  stdMat('leafVC', { map: TEX.foliage || null, alphaTest: 0.45, side: THREE.DoubleSide, vertexColors: true, roughness: 0.75, tile: 1 }, { wind: 'palm', key: 'lv', trans: 0.8, a2c: true });
  stdMat('foliage', { map: TEX.foliage || null, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.78, tile: 1 }, { wind: 'inst', key: 'fo', trans: 0.8, a2c: true });
  stdMat('flowers', { vertexColors: true, roughness: 0.55, side: THREE.DoubleSide, tile: 1 }, { wind: 'inst', key: 'fl', trans: 0.7 });
  stdMat('canopy', { vertexColors: true, roughness: 0.95, tile: 1, cast: false }, { key: 'ca', trans: 0.3, fragPars: GLSL_NOISE, mapFrag: 'float lfN=vn(vWPos.xz*1.6+vWPos.y*1.2)*0.55+vn(vWPos.xz*4.5-vWPos.y*3.1)*0.45; diffuseColor.rgb*=0.5+0.8*lfN;', afterNormal: '{ vec3 wq=vWPos*1.4; normal=normalize(normal+vec3(vn(wq.xz+wq.y*0.7)-0.5,vn(wq.zy*1.1+3.0)-0.5,vn(wq.xy*0.9+7.0)-0.5)*1.1); }' });
  stdMat('frondInst', { map: TEX.frond || null, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.75, tile: 1, cast: false }, { wind: 'inst', key: 'fi', trans: 0.8, a2c: true });
  stdMat('plainVC', { vertexColors: true, roughness: 0.55, tile: 1 });
  stdMat('matteVC', { vertexColors: true, roughness: 0.9, tile: 1 });
  stdMat('metal', { color: 0x2a2724, metalness: 0.7, roughness: 0.45, tile: 1 });
  stdMat('brass', { color: 0xa88545, metalness: 0.85, roughness: 0.35, tile: 1 });
  stdMat('glass', { color: 0xe8f4f2, transparent: true, opacity: 0.22, roughness: 0.04, metalness: 0, envMapIntensity: 1.6, depthWrite: false, tile: 1, cast: false }, { noWet: true });
  stdMat('bottleGlass', { vertexColors: true, transparent: true, opacity: 0.62, roughness: 0.08, metalness: 0, envMapIntensity: 1.4, tile: 1, cast: false }, { noWet: true });
  stdMat('liquid', { color: 0xdfe8a8, transparent: true, opacity: 0.55, roughness: 0.05, depthWrite: false, tile: 1, cast: false }, { noWet: true });
  stdMat('ice', { color: 0xf2fbff, transparent: true, opacity: 0.7, roughness: 0.18, depthWrite: false, tile: 1, cast: false }, { noWet: true });
  stdMat('chalk', { map: TEX.chalk || null, roughness: 0.92, tile: 1 }, { noWet: true });
  stdMat('sign', { map: TEX.sign || null, roughness: 0.8, tile: 1 });
  stdMat('labels', { map: TEX.labels, roughness: 0.6, tile: 1 }, { noWet: true });
  stdMat('radioFace', { map: TEX.radio || null, roughness: 0.7, tile: 1 }, { noWet: true });
  stdMat('vsigns', { map: TEX.vsigns || null, roughness: 0.75, tile: 1 });
  stdMat('boats', { map: TEX.boats || null, roughness: 0.55, side: THREE.DoubleSide, tile: 1 });
  // emissive groups (intensity driven by env update)
  stdMat('bulbStr', { color: 0xfff1d0, emissive: col(0xffc46e), emissiveIntensity: 0, roughness: 0.3, tile: 1, cast: false }, { noWet: true });
  stdMat('flame', { color: 0xfff1d0, emissive: col(0xffa040), emissiveIntensity: 0, roughness: 0.5, tile: 1, cast: false }, { noWet: true });
  stdMat('lampShade', { color: 0xf4e3c0, emissive: col(0xffb060), emissiveIntensity: 0, roughness: 0.7, side: THREE.DoubleSide, tile: 1 }, { noWet: true });
  stdMat('window', { color: 0x283038, emissive: col(0xffb469), emissiveIntensity: 0, roughness: 0.15, metalness: 0.0, tile: 1 }, { noWet: true });
  stdMat('boatLamp', { color: 0xfff1d0, emissive: col(0xffd59a), emissiveIntensity: 0, roughness: 0.3, tile: 1, cast: false }, { noWet: true });
  stdMat('dial', { color: 0xe8d8a8, emissive: col(0xffc070), emissiveIntensity: 0, roughness: 0.4, tile: 1 }, { noWet: true });
  stdMat('rope', { color: 0xc8b48a, roughness: 0.95, tile: 1 });
  stdMat('flowers2', { vertexColors: true, roughness: 0.55, side: THREE.DoubleSide, tile: 1 }, { key: 'f2', trans: 0.7 });
  stdMat('flagVC', { vertexColors: true, roughness: 0.85, side: THREE.DoubleSide, tile: 1 }, { wind: 'palm', key: 'fg', trans: 0.75 });
  stdMat('beerLiq', { color: 0xd8902a, transparent: true, opacity: 0.75, roughness: 0.1, depthWrite: false, tile: 1, cast: false }, { noWet: true });
  stdMat('net', { map: TEX.net || null, alphaTest: 0.22, side: THREE.DoubleSide, roughness: 0.9, tile: 1 });
  stdMat('wire', { color: 0x1c1a18, roughness: 0.6, tile: 1, cast: false }, { wind: 'palm', key: 'wi', noWet: true });
  stdMat('bulbBar', { color: 0xfff1d0, emissive: col(0xffc070), emissiveIntensity: 0, roughness: 0.3, tile: 1, cast: false }, { noWet: true });
  stdMat('nutVC', { vertexColors: true, roughness: 0.6, tile: 1 }, { wind: 'palm', key: 'nu' });
  stdMat('boatIn', { vertexColors: true, roughness: 0.7, side: THREE.DoubleSide, tile: 1 });
}

// ---------- renderer & scene ----------
function initRenderer() {
  const canvas = document.getElementById('view');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false, stencil: true, preserveDrawingBuffer: false });   // stencil: true so the depth buffer is 24-bit, not 16 (v34)
  // in a headset session three swaps every camera for the headset's; passes into render targets (sky, reflections, light probes) must keep their own
  { const rr = renderer.render.bind(renderer); renderer.render = (sc, cam) => { if (renderer.xr.isPresenting && renderer.getRenderTarget() !== null) { const xe = renderer.xr.enabled; renderer.xr.enabled = false; try { rr(sc, cam); } finally { renderer.xr.enabled = xe; } } else rr(sc, cam); }; }
  GL2 = renderer.capabilities.isWebGL2; leanInstall();   // the headset's own shaders (18_lean.js)
  MAXANISO = renderer.capabilities.getMaxAnisotropy();
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.8;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 6000);
  camera.rotation.order = 'YXZ';
  sunLight = new THREE.DirectionalLight(0xffffff, 2.5);
  sunLight.castShadow = true; sunLight.shadow.bias = -0.00035; sunLight.shadow.normalBias = 0.035;
  scene.add(sunLight); scene.add(sunLight.target);
  hemi = new THREE.HemisphereLight(0x8fb4e0, 0x9a8a68, 0.35); scene.add(hemi);
  applyQuality();
  // sky
  cloudNoiseInit();
  // the direction is normalised per pixel, not per vertex: interpolating unit vectors across the sphere's big triangles bent the
  // sky's gradients slightly at every edge (v56)
  skyMat = new THREE.ShaderMaterial({
    uniforms: SHU, side: THREE.BackSide, depthWrite: false, extensions: { derivatives: true },
    vertexShader: 'varying vec3 vDir; void main(){ vDir=(modelMatrix*vec4(position,1.0)).xyz-cameraPosition; vec4 p=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.0); gl_Position=p.xyww; }',
    fragmentShader: 'uniform float uTime; uniform samplerCube tSkyB, tSkyB2; uniform float uSkyB, uSkyBX; uniform vec4 uSkyBD;\n' + GLSL_NOISE + GLSL_SKY + GLSL_DITHER + GLSL_SKYWARP + 'varying vec3 vDir; void main(){ vec3 v=normalize(vDir); vec3 dvx=dFdx(v), dvy=dFdy(v); float pfw=max(length(abs(dvx)+abs(dvy)),1e-5); vec3 c; if(uSkyB>0.5){ vec4 b=mix(textureCube(tSkyB,skyWarp(v,uSkyBD.xy)),textureCube(tSkyB2,skyWarp(v,uSkyBD.zw)),uSkyBX); c=b.rgb+skySun(skyNight(vec3(0.0),v,dvx,dvy,pfw),v,pfw,2)*(1.0-b.a)+uFlash*(vec3(0.5,0.55,0.7)*0.4+vec3(0.9,0.92,1.0)*1.5*b.a); } else c=skyFull(v,true); gl_FragColor=vec4(c,1.0);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n gl_FragColor.rgb = ditherOut(gl_FragColor.rgb); }'
  });
  skyMesh = new THREE.Mesh(new THREE.SphereGeometry(4500, 40, 20), skyMat); skyMesh.frustumCulled = false; skyMesh.renderOrder = -10; scene.add(skyMesh);
  const envMatSky = new THREE.ShaderMaterial({
    uniforms: SHU, side: THREE.BackSide, depthWrite: false, extensions: { derivatives: true },
    vertexShader: 'varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform float uTime;\n' + GLSL_NOISE + GLSL_SKY + 'varying vec3 vDir; void main(){ vec3 v=normalize(vDir); vec3 c=skyFull(v,false); if(v.y<0.0) c=mix(c,vec3(0.06,0.09,0.1)*(uDayF+0.05)+c*0.3,clamp(-v.y*3.0,0.0,1.0)); gl_FragColor=vec4(c,1.0);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'
  });
  skyScene = new THREE.Scene(); skyScene.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), envMatSky));
  pmrem = new THREE.PMREMGenerator(renderer);
  addEventListener('resize', onResize);
  onResize();
}
let envLast = { t: -1, key: '' };
const SCENV = { ok: false, key: '', last: 0, QA: /[?&]qa/.test(location.search) };
// The environment map lives in one render target per kind for the whole session (PMR, kept across place switches).
// three r128 compares a material's envMap by identity, so a fresh texture on every refresh made every lit material
// pick its program again, and each refresh also allocated two 768×1024 targets and freed two: a spike every few seconds
// in the headset (v42). Rendering into the same target changes only the pixels.
const PMR = {};
function pmremKeep(kind, run) {
  const C = PMR[kind] || (PMR[kind] = {}), P = pmrem, alloc = P._allocateTargets;
  P._allocateTargets = function (t) { if (!C.out) { C.out = alloc.call(this, t); C.ping = this._pingPongRenderTarget; C.ping.dispose = () => { }; } this._pingPongRenderTarget = C.ping; return C.out; };
  try { return run(); } finally { P._allocateTargets = alloc; }
}
function envSet(rt) { scene.environment = rt.texture; envRT = rt; leanEnvStep(rt); }   // PMR owns the targets: never disposed between refreshes
// The room capture (indoor places): six faces of a cube seen from LOC.sceneEnvY, then the PMREM filter. Always the same
// path, so the shader variants it needs (linear output, no tone mapping) compile while the place loads. v41 and before
// captured at load with pmrem.fromScene (other variants) and in the headset with this cube, so the first capture in VR
// compiled 10–33 shaders mid-session: a freeze of a second or more, black at the edges of the view (v42).
function sceneEnvKey(coarse) {
  const sd = SHU.uSunDir.value, q = (v, s) => Math.round(v / s);
  // in a headset only a real change of light is worth a capture: the sun moving ~3°, cloud, lights coming on, rain
  if (coarse) return [q(sd.x, 0.05), q(sd.y, 0.05), q(sd.z, 0.05), q(SHU.uCloud.value, 0.25), q(ENV.villageF || 0, 0.34), ENV.weather, q(ENV.wet || 0, 0.5)].join(',');
  return [sd.x.toFixed(2), sd.y.toFixed(2), SHU.uCloud.value.toFixed(1), (ENV.villageF || 0).toFixed(1), ENV.weather, (ENV.wet || 0).toFixed(1)].join(',');
}
function sceneEnvUpdate(force) {
  const now = performance.now(), xr = XR.on && !force, key = sceneEnvKey(XR.on);
  if (!force && (key === SCENV.key || (!SCENV.QA && now - SCENV.last < (xr ? 15000 : 2500)))) return;
  SCENV.last = now; SCENV.key = key;
  // in a headset, never capture the whole room in one frame: one cube face per frame, then the filter on a frame of its own
  if (xr) { if (!SCENV.job) SCENV.job = { face: 0 }; return; }
  // the first capture of a place: light the room with the sky first, so the capture sees the room as it will look
  // (and compiles the variants it will keep using, with an environment map)
  envPrime(); SCENV.job = { face: 0, full: true }; while (SCENV.job) sceneEnvStep();
}
function envPrime() { if (!scene.environment) envSet(pmremKeep('sky', () => pmrem.fromScene(skyScene, 0, 0.1, 500))); }
// what the room capture leaves out: the sky (it has its own sphere), points, lines, sprites, transparent and blended
// things, anything marked noEnv, and the headset's hands and panel
function sceneEnvSkip(o) { return o === skyMesh || o.isPoints || o.isLine || o.isSprite || (o.userData && o.userData.noEnv) || (XR.rig && o === XR.rig) || (o.material && (Array.isArray(o.material) ? o.material.some(m => m.transparent || m.blending !== THREE.NormalBlending) : (o.material.transparent || o.material.blending !== THREE.NormalBlending))); }
function sceneEnvHidden() { const hid = []; scene.traverse(o => { if (o !== scene && o.visible && sceneEnvSkip(o)) hid.push(o); }); return hid; }
// renderer.compile for only these objects (r128's compile visits every object in the scene, visible or not; the
// scene's lights still come from the whole scene)
function compileOnly(objs, cam) { scene.traverse = cb => { for (const o of objs) cb(o); }; try { renderer.compile(scene, cam); } finally { delete scene.traverse; } }
// LOC.sceneEnvRes (default 256): v94, a place whose framed mirrors read this capture asks for a sharper one (see roomMirror)
function sceneEnvCube() { const res = (typeof LOC !== 'undefined' && LOC && LOC.sceneEnvRes) || 256; if (SCENV.cube && SCENV.cube.width !== res) { SCENV.cube.dispose(); SCENV.cube = null; }
  if (!SCENV.cube) { SCENV.cube = new THREE.WebGLCubeRenderTarget(res, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: true }); SCENV.cam = new THREE.CubeCamera(0.1, 6000, SCENV.cube); } return SCENV.cube; }
// the capture state: what the room capture hides, the sky sphere round the camera, linear output without tone mapping
function sceneEnvBegin(J) {
  const Y = LOC.sceneEnvY || 4.5, envSky = skyScene.children[0];
  const S = { sa: renderer.shadowMap.autoUpdate, tm: renderer.toneMapping, oe: renderer.outputEncoding, prev: renderer.getRenderTarget(), envSky, vis: [] };
  for (const o of (J.hid || (J.hid = sceneEnvHidden()))) if (o.visible) { o.visible = false; S.vis.push(o); }
  // the camera goes up to the capture height (it used to stay at the origin with the whole scene moved down, which
  // re-placed every object twice per face)
  // a place can move the capture point into its room (sceneEnvX/Z; the origin otherwise)
  const X = LOC.sceneEnvX || 0, Z = LOC.sceneEnvZ || 0; sceneEnvCube(); SCENV.cam.position.set(X, Y, Z); SCENV.cam.updateMatrixWorld(true);
  envSky.position.set(X, Y, Z); envSky.renderOrder = -10; scene.add(envSky);
  // the sun's shadow map: drawn once in a full capture (there may be none yet at load), never in a headset's face (the
  // capture hides some casters, and the main view would reuse that map)
  S.nu = renderer.shadowMap.needsUpdate; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = !!(J.full && J.face === 0);
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputEncoding = THREE.LinearEncoding;
  return S;
}
function sceneEnvEnd(S) {
  renderer.setRenderTarget(S.prev); skyScene.add(S.envSky); S.envSky.position.set(0, 0, 0); S.vis.forEach(o => o.visible = true);
  renderer.shadowMap.autoUpdate = S.sa; renderer.shadowMap.needsUpdate = S.nu || renderer.shadowMap.needsUpdate; renderer.toneMapping = S.tm; renderer.outputEncoding = S.oe;
}
function sceneEnvStep() {
  const J = SCENV.job; if (!J || !LOC || !LOC.sceneEnv) { SCENV.job = null; return; }
  if (J.face < 6) {
    const S = sceneEnvBegin(J);
    try { renderer.setRenderTarget(SCENV.cube, J.face); renderer.render(scene, SCENV.cam.children[J.face]); } finally { sceneEnvEnd(S); }
    J.face++; return; }
  SCENV.job = null; envSet(pmremKeep('cube', () => pmrem.fromCubemap(SCENV.cube.texture)));
}
// compile the capture's shader variants for everything in the scene, hidden things too (decorations, weather), so no
// capture in the headset ever has to compile (called from warmUp)
function sceneEnvObjs() { const objs = []; if (LOC && LOC.sceneEnv && SCENV.ok) (function walk(o) { for (const c of o.children) { if (sceneEnvSkip(c)) continue; if (c.material) objs.push(c); walk(c); } })(scene); return objs; }
function sceneEnvCompile(objs) {
  if (!LOC || !LOC.sceneEnv || !SCENV.ok) return 0; objs = objs || sceneEnvObjs(); if (!objs.length) return 0;
  const S = sceneEnvBegin({ face: 0, hid: [] });
  try { renderer.setRenderTarget(SCENV.cube, 0); compileOnly(objs, SCENV.cam.children[0]); } finally { sceneEnvEnd(S); }
  try { pmrem.compileCubemapShader(); } catch (e) { }
  return objs.length;
}
function updateEnvMap(force) {
  if (LOC && LOC.sceneEnv && SCENV.ok) return sceneEnvUpdate(force);
  const now = performance.now();
  const key = [SHU.uSunDir.value.x.toFixed(2), SHU.uSunDir.value.y.toFixed(2), SHU.uCloud.value.toFixed(2), SHU.uCloudDark.value.toFixed(2)].join(',');
  if (!force && (key === envLast.key || now - envLast.t < (XR.on ? 6000 : 500))) return;
  envLast.t = now; envLast.key = key;
  envSet(pmremKeep('sky', () => pmrem.fromScene(skyScene, 0, 0.1, 500)));
}
function applyQuality() {
  const hi = QUALITY.level === 'high';
  const dpr = window.devicePixelRatio || 1;
  RES.cap = IS_MOBILE ? Math.min(dpr, hi ? 2.0 : 1.5) : Math.min(dpr, hi ? 2 : 1.25);
  const ms = hi ? 2048 : 1024;
  if (sunLight.shadow.mapSize.x !== ms) { sunLight.shadow.mapSize.set(ms, ms); if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; } }
  renderer.setPixelRatio(RES.cap * RES.scale);
  if (typeof onResize === 'function' && camera) onResize();
}
function onResize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w > h ? 58 : 72;
  camera.updateProjectionMatrix();
  if (BLOOM.on) bloomResize();
}
// automatic resolution scaling
function resTick(dt) {
  if (VR.active) return;
  RES.frames++; RES.acc += dt;
  if (RES.acc < 1.0) return;
  const fps = RES.frames / RES.acc; RES.frames = 0; RES.acc = 0;
  // v136: a step up that had to be taken back within 10 s isn't tried again for a minute, then two, four...: a phone that holds 60 at 88 % and falls to 30 at 100 % went up and down for ever, a hitch every few seconds
  const now = performance.now(); if (now - RES.lastChange < 2000) return;
  if (fps < 38 && RES.scale > 0.55) { if (RES.upT && now - RES.upT < 10000) { RES.wait = Math.min(960000, (RES.wait || 30000) * 2); RES.noUp = now + RES.wait; } RES.scale = Math.max(0.55, RES.scale * 0.88); RES.lastChange = now; renderer.setPixelRatio(RES.cap * RES.scale); onResize(); }
  else if (fps > 56) { RES.fast++; if (RES.fast > 2 && RES.scale < 1 && now > (RES.noUp || 0)) { RES.upT = now; RES.scale = Math.min(1, RES.scale * 1.08); RES.lastChange = now; RES.fast = 0; renderer.setPixelRatio(RES.cap * RES.scale); onResize(); } }
  else RES.fast = 0;
  const el = document.getElementById('resInfo'); if (el) el.textContent = Math.round(fps) + ' fps · ' + Math.round(RES.scale * 100) + '% resolution';
  const hud = document.getElementById('fpsHud'); if (hud && hud.style.display === 'block') hud.textContent = Math.round(fps) + ' fps · ' + Math.round(RES.scale * 100) + '% res · ' + (QUALITY.level === 'high' ? 'High' : 'Standard');
}
// ---------- bloom (High only, never in VR) ----------
const BLOOM = { on: false };
function fsQuad(frag, uniforms) {
  return new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.0,1.0);}', fragmentShader: frag }));
}
function bloomSetup() {
  const mk = (w, h) => new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  BLOOM.scene = new THREE.Scene(); BLOOM.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const RT = GL2 && THREE.WebGLMultisampleRenderTarget ? THREE.WebGLMultisampleRenderTarget : THREE.WebGLRenderTarget;
  BLOOM.rt = new RT(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: true }); BLOOM.rt.texture.encoding = THREE.sRGBEncoding;   // depth+stencil = 24-bit depth (depth alone is 16-bit in r128)
  if (BLOOM.rt.samples !== undefined) BLOOM.rt.samples = 4;
  BLOOM.a = mk(4, 4); BLOOM.b = mk(4, 4); BLOOM.c = mk(4, 4); BLOOM.d = mk(4, 4); BLOOM.e = mk(4, 4); BLOOM.f = mk(4, 4);
  BLOOM.uB = { tSrc: { value: null }, uTh: { value: 0.82 } };
  BLOOM.bright = fsQuad('uniform sampler2D tSrc; uniform float uTh; varying vec2 vUv; void main(){ vec3 c=texture2D(tSrc,vUv).rgb; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(uTh,1.0,l),1.0); }', BLOOM.uB);
  BLOOM.uBl = { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } };
  BLOOM.blur = fsQuad('uniform sampler2D tSrc; uniform vec2 uDir; varying vec2 vUv; void main(){ vec3 s=texture2D(tSrc,vUv).rgb*0.227; s+=(texture2D(tSrc,vUv+uDir*1.385).rgb+texture2D(tSrc,vUv-uDir*1.385).rgb)*0.316; s+=(texture2D(tSrc,vUv+uDir*3.231).rgb+texture2D(tSrc,vUv-uDir*3.231).rgb)*0.07; gl_FragColor=vec4(s,1.0); }', BLOOM.uBl);
  BLOOM.uC = { tScene: { value: null }, tB1: { value: null }, tB2: { value: null }, tB3: { value: null }, uStr: { value: 0.5 }, uHaze: { value: 0 }, uGrade: { value: 0 } };
  BLOOM.comp = fsQuad('uniform sampler2D tScene,tB1,tB2,tB3; uniform float uStr,uHaze,uGrade; varying vec2 vUv; void main(){ vec3 c=texture2D(tScene,vUv).rgb; vec3 b=texture2D(tB1,vUv).rgb*0.6+texture2D(tB2,vUv).rgb*0.8; c+=b*uStr; if(uGrade>0.0){ c+=texture2D(tB3,vUv).rgb*uHaze; c+=vec3(0.02,0.008,0.032)*(1.0-c)*uGrade; float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=mix(vec3(l),c,1.0+0.1*uGrade); vec2 q=(vUv-0.5)*vec2(1.0,0.8); c*=1.0-uGrade*0.3*smoothstep(0.25,0.75,length(q)*1.5); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5)/255.0; } gl_FragColor=vec4(c,1.0); }', BLOOM.uC);
  BLOOM.ready = true; bloomResize();
}
function bloomResize() {
  if (!BLOOM.ready) return;
  const v = new THREE.Vector2(); renderer.getDrawingBufferSize(v);
  BLOOM.rt.setSize(v.x, v.y);
  const hw = Math.max(1, v.x >> 1), hh = Math.max(1, v.y >> 1), qw = Math.max(1, v.x >> 2), qh = Math.max(1, v.y >> 2);
  BLOOM.a.setSize(hw, hh); BLOOM.b.setSize(hw, hh); BLOOM.c.setSize(qw, qh); BLOOM.d.setSize(qw, qh);
  BLOOM.hw = hw; BLOOM.hh = hh; BLOOM.qw = qw; BLOOM.qh = qh; BLOOM.ew = Math.max(1, v.x >> 3); BLOOM.eh = Math.max(1, v.y >> 3); BLOOM.e.setSize(BLOOM.ew, BLOOM.eh); BLOOM.f.setSize(BLOOM.ew, BLOOM.eh);
}
function bloomPass(mesh, target) { BLOOM.scene.children.length = 0; BLOOM.scene.add(mesh); renderer.setRenderTarget(target); renderer.render(BLOOM.scene, BLOOM.cam); }
// ---------- both eyes, one after the other (v79) ----------
// three r128 draws a headset frame object by object, each object once per eye in turn. Every draw then switches the camera,
// and a camera switch makes r128 recompute the lights' view-space data and re-send every uniform of the material, so a
// headset frame cost far more main-thread time than two plain renders (the Quest's logs on 14 Dec 2026: the Riad at 25 fps,
// almost all of it JavaScript). Here the left eye is drawn whole, then the right: the uniforms and lights are set up once
// per material per eye, and each eye culls against its own frustum. Same pixels; `window.__xrInterleave = 1` goes back.
const EYES = { cams: [], full: new THREE.Vector4(), q: null, qs: [], gpu: [] };
function eyeCam(i, src) {
  let c = EYES.cams[i]; if (!c) { c = EYES.cams[i] = new THREE.PerspectiveCamera(); c.matrixAutoUpdate = false; c.viewport = new THREE.Vector4(); }
  c.matrix.copy(src.matrixWorld); c.matrixWorld.copy(src.matrixWorld); c.matrixWorldInverse.copy(src.matrixWorldInverse);
  c.projectionMatrix.copy(src.projectionMatrix); c.projectionMatrixInverse.copy(src.projectionMatrixInverse);
  c.layers.mask = src.layers.mask; c.viewport.copy(src.viewport); c.near = src.near; c.far = src.far; return c;
}
// GPU time of the eyes' pass, where the browser offers timer queries (every 12th frame, read back a few frames later)
function eyesGpuBegin(gl) {
  if (EYES.q === false) return null; if (!EYES.q) { EYES.q = GL2 && gl.getExtension('EXT_disjoint_timer_query_webgl2') || false; if (!EYES.q) return null; }
  for (let i = EYES.qs.length - 1; i >= 0; i--) { const q = EYES.qs[i]; if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) {
    const ns = gl.getQueryParameter(q, gl.QUERY_RESULT), dis = gl.getParameter(EYES.q.GPU_DISJOINT_EXT); if (!dis) { EYES.gpu.push(ns / 1e6); if (EYES.gpu.length > 60) EYES.gpu.shift(); }
    gl.deleteQuery(q); EYES.qs.splice(i, 1); } }
  if ((XR.fc || 0) % 12 || EYES.qs.length > 3) return null; const q = gl.createQuery(); gl.beginQuery(EYES.q.TIME_ELAPSED_EXT, q); return q;
}
function renderEyes(sc, ac) {
  const xe = renderer.xr.enabled, ac0 = renderer.autoClear, pr = renderer.getPixelRatio(), inf = renderer.info, ar = inf.autoReset, su = sc.autoUpdate, gl = renderer.getContext();
  let q = null; try { q = eyesGpuBegin(gl); } catch (e) { EYES.q = false; }
  renderer.getViewport(EYES.full); inf.autoReset = false; inf.reset();
  try {
    for (let i = 0; i < ac.cameras.length; i++) {
      const c = eyeCam(i, ac.cameras[i]), v = c.viewport;
      renderer.xr.enabled = false;   // render() would otherwise swap the eye for the whole ArrayCamera
      // setViewport multiplies by the pixel ratio and floors: the quarter pixel keeps the eye's exact framebuffer rectangle
      renderer.setViewport((v.x + 0.25) / pr, (v.y + 0.25) / pr, (v.z + 0.25) / pr, (v.w + 0.25) / pr);
      if (i > 0) { renderer.autoClear = false; sc.autoUpdate = false; }   // one clear (it clears both eyes) and one matrix update
      renderer.render(sc, c);
    }
  } finally { renderer.xr.enabled = xe; renderer.autoClear = ac0; sc.autoUpdate = su; inf.autoReset = ar; renderer.setViewport(EYES.full);
    if (q) { try { gl.endQuery(EYES.q.TIME_ELAPSED_EXT); EYES.qs.push(q); } catch (e) { } } }
}
// r128 re-sends uniform arrays (a vec3[] of room windows, a float[] of lantern switches...) on every draw that refreshes a
// material, without checking whether they changed: single uniforms have a cache, arrays don't. Places' patched materials carry
// several arrays each, so a headset frame made about a thousand needless uniform calls. Each compiled program's array uniforms
// get a value cache here (checked when the number of programs changes). Texture arrays are left alone.
const UNIC = { n: -1, s: new Float32Array(4096) };
function uniCacheWrap(u) {
  if (u.__cw) return; u.__cw = true; const f = u.setValue; let c = null;
  u.setValue = function (gl, v, tex) {
    if (!v || typeof v.length !== 'number' || !v.length || (v[0] && v[0].isTexture)) return f.call(this, gl, v, tex);
    const S = UNIC.s; let n = 0;
    for (let i = 0; i < v.length; i++) { const e = v[i]; if (n > 4080) return f.call(this, gl, v, tex);
      if (typeof e === 'number') S[n++] = e;
      else if (e && e.elements) { const el = e.elements; if (n + el.length > 4080) return f.call(this, gl, v, tex); for (let k = 0; k < el.length; k++) S[n++] = el[k]; }
      else if (e && e.isColor) { S[n++] = e.r; S[n++] = e.g; S[n++] = e.b; }
      else if (e && e.x !== undefined) { S[n++] = e.x; S[n++] = e.y; if (e.z !== undefined) S[n++] = e.z; if (e.w !== undefined) S[n++] = e.w; }
      else return f.call(this, gl, v, tex); }
    if (c && c.length === n) { let same = true; for (let i = 0; i < n; i++) if (c[i] !== S[i]) { same = false; break; } if (same) return; }
    if (!c || c.length !== n) c = new Float32Array(n); c.set(S.subarray(0, n)); return f.call(this, gl, v, tex);
  };
}
function uniCacheProg(p) {
  if (!p || p.__uc) return; p.__uc = true; let U; try { U = p.getUniforms(); } catch (e) { return; }
  const walk = seq => { for (const u of seq || []) { if (u.seq) walk(u.seq); else if (u.size !== undefined && typeof u.setValue === 'function') uniCacheWrap(u); } };
  walk(U && U.seq);
}
function uniCachePatch() {
  const P = renderer && renderer.info && renderer.info.programs; if (!P || P.length === UNIC.n || window.__noUniCache) return; UNIC.n = P.length;
  for (const p of P) uniCacheProg(p);
}
// v83: the headset's sky cache (see skyBg): 768 a face, half-float, a quarter of a face every other frame (v127), so the whole sky is renewed in 48 frames. Only used in XR
// (SHU.uSkyB): the phone works its sky out per pixel. The cost map measured the sky at 6-13 ms of the Quest's frame where much of it shows.
// v136 (Ollie: the clouds stagger and stutter). A patch of sky stood still for 48 frames and then jumped, each patch at its own moment. Now there are three cubes: two finished ones are shown, one
// fading into the other over the same 48 frames in which the third is drawn, and each is read along the wind (skyWarp in the sky's shader), so its clouds stand where they are at this very frame.
// A cube is drawn as of one moment (O: the wind's offset, taken two rounds ahead, the middle of the time it will be on show). A sudden change of light (a time preset, not the sun's own drift)
// draws six whole faces, one a frame, and shows them at once.
const SKYB = { R: [], O: [], a: 0, b: 0, w: 1, c: 0, hurry: 0, ok: false, n: 0 };
function skyBigCube(i) {
  if (!SKYB.R[i]) { SKYB.R[i] = new THREE.WebGLCubeRenderTarget(768, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); SKYB.O[i] = new THREE.Vector2(); }
  return SKYB.R[i];
}
function skyBigInit() {
  if (SKYB.cams || !GL2) return; try {
    const rt = skyBigCube(0);   // the other two only once a headset session needs them
    SKYB.mat = new THREE.ShaderMaterial({ uniforms: SHU, side: THREE.BackSide, depthWrite: false, depthTest: false, extensions: { derivatives: true },
      vertexShader: 'varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform float uTime;\n' + GLSL_NOISE + GLSL_SKY + 'varying vec3 vDir; void main(){ gl_FragColor=skyBg(normalize(vDir)); }' });
    SKYB.scene = new THREE.Scene(); SKYB.scene.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), SKYB.mat));
    const cc = new THREE.CubeCamera(0.1, 500, rt); SKYB.cams = cc.children.slice(); SKYB.cc = cc; SKYB.scene.add(cc); cc.updateMatrixWorld(true);
  } catch (e) { console.warn('sky cache', e); SKYB.cams = null; } }
// draws face f (q: only that quarter of it) of cube i, as of the wind offset SKYB.O[i] and without lightning (the sky's shader adds that live)
function skyBigDraw(i, f, q) {
  const R = skyBigCube(i), off = SHU.uCloudOff.value, ox = off.x, oy = off.y, fl = SHU.uFlash.value, prevT = renderer.getRenderTarget(), xe = renderer.xr.enabled, tm = renderer.toneMapping;
  renderer.xr.enabled = false; renderer.toneMapping = THREE.NoToneMapping; off.copy(SKYB.O[i]); SHU.uFlash.value = 0;
  if (q === undefined) R.scissorTest = false; else { R.scissorTest = true; R.scissor.set((q & 1) * 384, (q >> 1) * 384, 384, 384); }
  try { renderer.setRenderTarget(R, f); renderer.render(SKYB.scene, SKYB.cams[f]); SKYB.ok = true; } catch (e) { console.warn('sky cache step', e); SKYB.ok = false; }
  finally { off.set(ox, oy); SHU.uFlash.value = fl; renderer.setRenderTarget(prevT); renderer.xr.enabled = xe; renderer.toneMapping = tm; }
}
function skyBigStep(all) {
  if (LOC && LOC.noSky && all !== true) return;   // a room with no windows: no sky to keep up to date
  if (!SKYB.cams) skyBigInit(); if (!SKYB.cams || window.__noSkyB) { SHU.uSkyB.value = 0; return; }
  const B = SKYB, use = XR.on || all === 'qa', off = SHU.uCloudOff.value, sd = SHU.uSunDir.value, L = B.last || (B.last = { x: 9, y: 9, z: 9, c: 9, d: 9 });
  if (!use && all !== true) { SHU.uSkyB.value = 0; B.n = 0; return; }
  const jump = Math.abs(sd.x - L.x) + Math.abs(sd.y - L.y) + Math.abs(sd.z - L.z) > 0.02 || Math.abs(SHU.uCloud.value - L.c) + Math.abs(SHU.uCloudDark.value - L.d) > 0.03;   // since the last frame
  L.x = sd.x; L.y = sd.y; L.z = sd.z; L.c = SHU.uCloud.value; L.d = SHU.uCloudDark.value;
  const full = all === true || all === 'qa' || B.n === 0; B.n++;
  const show = i => { B.a = B.b = i; B.w = (i + 1) % 3; B.c = 0; B.p = null; };
  if (full) { skyBigCube(0); B.O[0].copy(off); for (let f = 0; f < 6; f++) skyBigDraw(0, f); show(0); B.hurry = 0; B.again = false; }
  else {
    if (jump) { if (B.hurry) B.again = true; else B.hurry = 6; }
    if (B.hurry) {   // the old sky stays up, still drifting, until the new one is whole
      if (B.hurry === 6) { skyBigCube(B.w); B.O[B.w].copy(off); } skyBigDraw(B.w, 6 - B.hurry); if (!--B.hurry) { show(B.w); if (B.again) { B.again = false; B.hurry = 6; } } }
    else {
      if (B.c === 48) { const a = B.a; B.a = B.b; B.b = B.w; B.w = a === B.a ? 3 - B.a - B.b : a; B.c = 0; }
      if (B.c === 0) { skyBigCube(B.w); const p = B.p || off; B.O[B.w].set(off.x + (off.x - p.x) * 2, off.y + (off.y - p.y) * 2); B.p = off.clone(); }
      if (!(B.c & 1)) { const k = B.c >> 1; skyBigDraw(B.w, k >> 2, k & 3); }
      B.c++; } }
  // how far the wind has carried the clouds since (or before) each cube's moment, in skyClouds' own measure: uvA = v.xz / (vy + 0.12) * 0.5 * 0.3 * streak + offset * 0.33
  const st = SHU.uCloudStreak.value, kx = 2.2 * (1 + 0.8 * st), ky = 2.2 / (1 + 0.25 * st), oa = B.O[B.a], ob = B.O[B.b];
  SHU.uSkyBD.value.set((off.x - oa.x) * kx, (off.y - oa.y) * ky, (off.x - ob.x) * kx, (off.y - ob.y) * ky); SHU.uSkyBX.value = B.a === B.b ? 0 : Math.max(0, B.c - 1) / 48;
  SHU.tSkyB.value = B.R[B.a].texture; SHU.tSkyB2.value = B.R[B.b].texture; SHU.uSkyB.value = use && B.ok ? 1 : 0;
}
const SKYC = { rt: null, cams: [], f: 0, ok: false };
function skyCubeInit() {
  if (SKYC.rt || !GL2) return; try {
    SKYC.rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
    const cc = new THREE.CubeCamera(0.1, 500, SKYC.rt); SKYC.cams = cc.children.slice(); SKYC.cc = cc; skyScene.add(cc);
  } catch (e) { console.warn('sky cube', e); SKYC.rt = null; } }
// one face a frame (all six at load: skyCubeAll), so the reflection follows the sky within six frames
function skyCubeStep(all) {
  if (LOC && LOC.noSky && all !== true) return;
  if (!SKYC.rt) skyCubeInit(); if (!SKYC.rt || window.__noSkyC) { SHU.uSkyC.value = 0; return; }
  const prevT = renderer.getRenderTarget(), xe = renderer.xr.enabled, tm = renderer.toneMapping; renderer.xr.enabled = false; renderer.toneMapping = THREE.NoToneMapping;   // linear, as the water expects (PMREM does the same)
  // a jump in the light (a time preset, a QA render) redraws all six faces at once, except in the headset
  const sd = SHU.uSunDir.value, key = Math.round(sd.y * 200) + ',' + Math.round(Math.atan2(sd.x, sd.z) * 30) + ',' + Math.round(SHU.uCloud.value * 20);
  if (key !== SKYC.key) { if (SKYC.key && !XR.on) all = true; SKYC.key = key; }
  try { for (let k = 0; k < (all ? 6 : 1); k++) { const f = SKYC.f; SKYC.f = (f + 1) % 6; SKYC.cc.updateMatrixWorld(); renderer.setRenderTarget(SKYC.rt, f); renderer.render(skyScene, SKYC.cams[f]); } SKYC.ok = true; }
  catch (e) { console.warn('sky cube step', e); SKYC.ok = false; }
  finally { renderer.setRenderTarget(prevT); renderer.xr.enabled = xe; renderer.toneMapping = tm; }
  SHU.tSkyC.value = SKYC.rt.texture; SHU.uSkyC.value = SKYC.ok ? 1 : 0;
}
function renderFrame() {
  if (SCENV.job) sceneEnvStep();
  skyCubeStep(); skyBigStep(window.__skyB ? 'qa' : undefined);
  uniCachePatch();
  const G = LOC && LOC.glow, useBloom = !VR.active && !XR.on && (QUALITY.level === 'high' || !!G);
  if (LOC && LOC.preRender && !VR.active && !XR.on) LOC.preRender();
  if (!useBloom) { renderer.setRenderTarget(null); if (XR.on && renderer.xr.isPresenting && !window.__xrInterleave) renderEyes(scene, renderer.xr.getCamera(camera)); else renderer.render(scene, camera); return; }
  if (!BLOOM.ready) bloomSetup();
  BLOOM.on = true;
  renderer.setRenderTarget(BLOOM.rt); renderer.render(scene, camera);
  const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
  BLOOM.uB.uTh.value = G ? G.th : 0.82;
  BLOOM.uB.tSrc.value = BLOOM.rt.texture; bloomPass(BLOOM.bright, BLOOM.a);
  BLOOM.uBl.tSrc.value = BLOOM.a.texture; BLOOM.uBl.uDir.value.set(1 / BLOOM.hw, 0); bloomPass(BLOOM.blur, BLOOM.b);
  BLOOM.uBl.tSrc.value = BLOOM.b.texture; BLOOM.uBl.uDir.value.set(0, 1 / BLOOM.hh); bloomPass(BLOOM.blur, BLOOM.a);
  BLOOM.uBl.tSrc.value = BLOOM.a.texture; BLOOM.uBl.uDir.value.set(2 / BLOOM.hw, 0); bloomPass(BLOOM.blur, BLOOM.c);
  BLOOM.uBl.tSrc.value = BLOOM.c.texture; BLOOM.uBl.uDir.value.set(0, 1 / BLOOM.qh); bloomPass(BLOOM.blur, BLOOM.d);
  if (G) { // a wide, low glow: humid air lit by the signs
    BLOOM.uBl.tSrc.value = BLOOM.d.texture; BLOOM.uBl.uDir.value.set(2 / BLOOM.ew, 0); bloomPass(BLOOM.blur, BLOOM.e);
    BLOOM.uBl.tSrc.value = BLOOM.e.texture; BLOOM.uBl.uDir.value.set(0, 2 / BLOOM.eh); bloomPass(BLOOM.blur, BLOOM.f);
    BLOOM.uBl.tSrc.value = BLOOM.f.texture; BLOOM.uBl.uDir.value.set(3 / BLOOM.ew, 0); bloomPass(BLOOM.blur, BLOOM.e);
    BLOOM.uBl.tSrc.value = BLOOM.e.texture; BLOOM.uBl.uDir.value.set(0, 3 / BLOOM.eh); bloomPass(BLOOM.blur, BLOOM.f); }
  BLOOM.uC.tScene.value = BLOOM.rt.texture; BLOOM.uC.tB1.value = BLOOM.a.texture; BLOOM.uC.tB2.value = BLOOM.d.texture; BLOOM.uC.tB3.value = G ? BLOOM.f.texture : BLOOM.d.texture;
  BLOOM.uC.uStr.value = G ? G.str : 0.5; BLOOM.uC.uHaze.value = G ? G.haze : 0; BLOOM.uC.uGrade.value = G ? G.grade : 0;
  bloomPass(BLOOM.comp, null);
  renderer.toneMapping = tm;
}

