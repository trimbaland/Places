// ===================== 330 THE MIDTOWN PENTHOUSE: THE CITY'S OWN SHADERS (v118). Everything below the terrace used three's standard material (lamps,
// shadow map, site maps, reflections, none of which reach the street), and it still looked flat: no building shaded another. Now the city has small
// shaders of its own: one program and one draw call per cell for all the façades (a texture array holds the seven façades and the roofs), three faces a
// box instead of five, and real shadows: the city's heights are kept as a picture, and a chain of passes works out how high the shade of everything
// towards the sun reaches at each spot, so the towers throw their shadows across the streets and the tops alone catch the last light. =====================
const NYC_KIND = { fBrick: 0, fLime: 1, fGlassB: 2, fGlassD: 3, fDeco: 4, fEsb: 5, fGrid: 6, mech: 13 };
const NYC_SH = { x: -2300, z: -3500, s: 4600, n: 1024 };   // the square the shadows are worked out for (scene metres; 4.5 m a texel)
// ---------- the texture array: 0-6 façades, 7-12 roofs, 13 plant-room louvres ----------
function nycArray() {
  const S = 512, L = 14, D = new Uint8Array(S * S * 4 * L), [c, g] = kitCv(S, S), hasR = artHas('roofs'), rim = hasR ? artTex('roofs').image : null;
  const put = i => D.set(g.getImageData(0, 0, S, S).data, i * S * S * 4);
  // a texture's own picture, bottom row first (as the GPU keeps it)
  const draw = (t, fb) => { g.setTransform(1, 0, 0, 1, 0, 0); const im = t && t.map && t.map.image; if (im && im.data && im.width) { const [c2, g2] = kitCv(im.width, im.height), id = g2.createImageData(im.width, im.height); id.data.set(im.data); g2.putImageData(id, 0, 0); g.drawImage(c2, 0, 0, S, S); }
    else if (im && im.width) { if (t.map.flipY) { g.translate(0, S); g.scale(1, -1); } g.drawImage(im, 0, 0, S, S); g.setTransform(1, 0, 0, 1, 0, 0); } else { g.fillStyle = '#' + new THREE.Color(fb || 0x888888).getHexString(); g.fillRect(0, 0, S, S); } };
  for (const k in NY_FAC) { const F = NY_FAC[k]; if (F.pic) { const a = artCrop('nyfronts', F.pic), y = Math.round(a.height * (F.top || 0)); g.setTransform(1, 0, 0, -1, 0, S); g.drawImage(a, 0, y, a.width, a.height - y, 0, 0, S, S); g.setTransform(1, 0, 0, 1, 0, 0); } else draw(TEX[F.t], F.fb); put(NYC_KIND[k]); }
  for (let i = 0; i < 6; i++) { if (rim) { const w = rim.width / 3, h = rim.height / 2; g.drawImage(rim, (i % 3 + 0.02) * w, (Math.floor(i / 3) + 0.02) * h, w * 0.96, h * 0.96, 0, 0, S, S); } else draw(TEX.nyRoofT, 0x77736c); put(7 + i); }
  g.fillStyle = '#8b8d8c'; g.fillRect(0, 0, S, S); for (let y = 0; y < S; y += 32) { g.fillStyle = '#5d605f'; g.fillRect(0, y, S, 13); g.fillStyle = '#a9abaa'; g.fillRect(0, y + 13, S, 4); } for (let x = 0; x < S; x += 128) { g.fillStyle = '#747675'; g.fillRect(x, 0, 12, S); } put(13);
  const t = new THREE.DataTexture2DArray(D, S, S, L); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(4, MAXANISO || 1); t.needsUpdate = true; return t; }
// ---------- uniforms shared by everything out there ----------
function nycInit() { nyFacPics(); const U = NY.cityU; Object.assign(U, { uSunL: { value: new THREE.Color(0, 0, 0) }, uSkyA: { value: new THREE.Color(0.3, 0.35, 0.4) }, uGnd: { value: new THREE.Color(0.1, 0.1, 0.1) }, tSh: { value: null }, tSh1: { value: null }, uShF: { value: 0 }, uShR: { value: new THREE.Vector3(NYC_SH.x, NYC_SH.z, 1 / NYC_SH.s) }, uPO: { value: 0.6 }, uPR: { value: 0.4 }, uWin: { value: 0 }, uGold: { value: 0 }, tCity: { value: null } });
  NY.hb = []; U.tCity.value = nycArray(); }
const NYC_FOG = `uniform float uHazeY0; uniform float uHazeK; uniform vec3 uHazeCol; uniform vec3 uHazeSun; uniform float uHazeDen; uniform float uHazeMul; uniform vec3 uSunDir;
vec4 nycFog(vec3 w) { vec3 vd = w - cameraPosition; float dist = length(vd), ha = max(cameraPosition.y - uHazeY0, 0.0), hb = max(w.y - uHazeY0, 0.0), dh = hb - ha;
  float hf = abs(dh) > 1.0 ? (exp(-uHazeK * ha) - exp(-uHazeK * hb)) / (uHazeK * dh) : exp(-uHazeK * hb);
  float sa = pow(dot(normalize(vd.xz + vec2(1e-5)), normalize(uSunDir.xz + vec2(1e-5))) * 0.5 + 0.5, 5.0); return vec4(mix(uHazeCol, uHazeSun, sa), 1.0 - exp(-dist * uHazeDen * uHazeMul * hf)); }
`;
const NYC_LIT = `uniform sampler2D tSh; uniform sampler2D tSh1; uniform float uShF; uniform vec3 uShR; uniform vec3 uSunL; uniform vec3 uSkyA; uniform vec3 uGnd; uniform float uGY;
// x: how much of the sun gets here, y: how much of the sky (deep in a street there is little)
vec2 nycShade(vec3 w, vec3 n) { vec2 q = (w.xz + n.xz * 6.0 - uShR.xy) * uShR.z, e = smoothstep(0.0, 0.03, q) * smoothstep(0.0, 0.03, 1.0 - q); float inq = e.x * e.y, hb = w.y - uGY; vec2 s = mix(texture2D(tSh, q).rg, texture2D(tSh1, q).rg, uShF);
  return vec2(mix(0.85, smoothstep(-2.0, 3.5, hb + 2.5 - s.r), inq), mix(0.8, mix(0.34, 1.0, smoothstep(-80.0, 10.0, hb - s.g)), inq)); }
`;
const NYC_OUT = `
  #ifdef TONE_MAPPING
  c = toneMapping(clamp(c, vec3(0.0), vec3(32.0)));
  #endif
  c = linearToOutputTexel(vec4(c, 1.0)).rgb; gl_FragColor = vec4(c + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0, 1.0);`;
function nycMat(name, o) { const U = NY.cityU, u = { uGY: { value: NY.GY } };
  for (const k of ['uGrOn', 'uGrLift', 'uGrGain', 'uGrGam', 'uGrSat', 'uGrCon', 'uGrTame', 'uGrSoft', 'uGradeN', 'uHazeY0', 'uHazeK', 'uHazeCol', 'uHazeSun', 'uHazeDen', 'uHazeMul', 'uSunDir', 'uTime', 'uSoft', 'uSunCol', 'uLite']) if (SHU[k]) u[k] = SHU[k];
  u.uHazeDen = NY.uHz;   // the city's own haze; the engine's is kept thin so that rooms and terrace skip its maths
  Object.assign(u, U, o.uniforms || {});
  const m = new THREE.ShaderMaterial({ name, uniforms: u, defines: o.defines || {}, vertexShader: o.vs, fragmentShader: o.fs, side: o.side || THREE.FrontSide }); m.extensions.derivatives = true;
  m.userData = { tile: 1, cast: false, receive: false }; MATS[name] = m; return m; }
// ---------- the façades ----------
const nycV4 = a => 'vec4(' + a.map(v => v.toFixed(4)).join(', ') + ')';
function nycFacGL() { const K = Object.keys(NYC_KIND).filter(k => NY_FAC[k]); return `const vec4 KT[7] = vec4[7](${K.map(k => nycV4([NY_FAC[k].tw, NY_FAC[k].th, ...NY_FAC[k].b])).join(', ')});
const vec4 KW[7] = vec4[7](${K.map(k => nycV4(NY_FAC[k].w)).join(', ')});
const vec4 KP[7] = vec4[7](${K.map(k => nycV4([NY_FAC[k].g, NY_FAC[k].o, NY_FAC[k].g > 0.3 ? 0 : 1, 0])).join(', ')});
`; }
const NYC_FAC_VS = () => nycFacGL() + NYC_FOG + `
uniform float uGY;
#ifdef NYI
attribute vec3 aC; attribute vec4 aS; attribute vec4 aT;
#else
uniform float uKind; uniform vec3 uTint; uniform float uTs;
#endif
varying vec2 vUv; varying vec2 vCell; varying vec4 vWr; varying vec4 vP; varying vec4 vCol; varying vec3 vW; varying vec3 vN; varying vec4 vFog; varying vec4 vE;
void main() {
#ifdef NYI
  float kd = aS.w, ts = 1.0; vec3 h3 = vec3(aS.x * 0.5, aS.z, aS.y * 0.5), n = normal, p = position;   // only the faces towards you: the box's x and z sides swap over with the eye
  vec2 sd = vec2(cameraPosition.x > aC.x ? 1.0 : -1.0, cameraPosition.z > aC.z ? 1.0 : -1.0); if (abs(n.x) > 0.5) { p.x *= sd.x; n.x *= sd.x; } if (abs(n.z) > 0.5) { p.z *= sd.y; n.z *= sd.y; }
  vec3 P = p * h3; vW = aC + P; vCol = aT; vE = vec4(h3.xz - abs(P.xz), h3.y - P.y, 1.0);
#else
  float kd = uKind, ts = uTs; vec4 w4 = modelMatrix * vec4(position, 1.0); vW = w4.xyz; vec3 P = vW, n = normalize(mat3(modelMatrix) * normal); vCol = vec4(uTint, 0.37); vE = vec4(50.0, 50.0, 50.0, 0.0);
#endif
  int k = int(min(kd, 6.0) + 0.5); vec4 T = KT[k]; T.xy *= ts; vN = n; float up = step(0.9, n.y); vec3 tg = up > 0.5 ? vec3(1.0, 0.0, 0.0) : normalize(vec3(n.z, 0.0, -n.x) + 1e-6);
  vec2 q = vec2((dot(P, tg) + vCol.a * 37.0) / T.x, (vW.y - uGY) / T.y); if (kd > 12.5) q = vec2(dot(P, tg), vW.y) / 4.0; vCell = q * T.zw; vUv = up > 0.5 ? vW.xz / 17.0 + vCol.a * 7.0 : q;
  vWr = KW[k]; vP = vec4(KP[k].xyz, up > 0.5 && kd < 12.5 ? 7.0 + floor(fract(vCol.a * 13.7) * 5.999) : kd); if (kd > 12.5) vP.xyz = vec3(0.0, -1.0, 0.0);
  vFog = nycFog(vW); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`;
const NYC_FAC_FS = () => `precision mediump sampler2DArray; uniform mediump sampler2DArray tCity; uniform vec3 uSunDir; uniform vec3 uHazeCol; uniform vec3 uHazeSun; uniform vec3 uSkyZ; uniform float uTime; uniform float uSoft; uniform float uNight; uniform float uWin; uniform float uPO; uniform float uPR; uniform float uLitK; uniform float uLitF;
uniform vec3 uFlood; uniform float uFloodK; uniform float uGold;
` + NYC_LIT + `
varying vec2 vUv; varying vec2 vCell; varying vec4 vWr; varying vec4 vP; varying vec4 vCol; varying vec3 vW; varying vec3 vN; varying vec4 vFog; varying vec4 vE;
float nyH1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float nyPulse(float x, float a, float b, float w) { w = max(w, 1e-4); return (clamp(x + 0.5 * w, a, b) - clamp(x - 0.5 * w, a, b)) / w; }
// the lit windows at one size: n = how many real windows share a cell. Far off, a cell of several windows is drawn as one light of the same size on
// screen, lit as often, so a distant tower still glitters instead of fading to an even brown
vec3 nyWins(float n, vec2 w, float off) { vec2 c = vCell / n, ci = floor(c), f = c - ci; w /= n; float sd = vCol.a;
  vec2 cr = vec2(off > 0.5 && n < 1.5 ? floor(ci.x / (2.0 + floor(3.0 * fract(sd * 17.3 + ci.y * 0.37)))) : ci.x, ci.y); float h = nyH1(cr * vec2(1.0, 1.31) + sd * 91.7 + n), h2 = nyH1(ci * vec2(1.73, 0.61) + sd * 37.3 - n), fh = nyH1(vec2(ci.y + n * 3.0, sd * 53.1)), blk = 0.55 + 0.9 * fract(sd * 31.7);
  float p = off > 0.5 ? uPO * (fh < 0.55 ? 1.45 : 0.4) : uPR; float on = step(h, p * blk * uLitF);
  vec3 col = off > 0.5 ? mix(vec3(1.0, 0.78, 0.5), vec3(0.8, 0.9, 1.0), step(0.72, fract(sd * 23.7 + fh * 0.6))) : mix(vec3(1.0, 0.64, 0.3), vec3(1.0, 0.82, 0.58), step(0.6, fract(h2 * 5.1)));
  col = mix(col, vec3(0.42, 0.6, 1.0) * (0.75 + 0.25 * sin(uTime * 5.0 + h * 40.0)), step(0.955, fract(h2 * 4.3)) * (1.0 - off));
  float br = (0.13 + 0.42 * h2 * h2 + 0.9 * step(0.95, h2)) * (0.62 + 0.6 * f.y); return col * (on * br * nyPulse(f.x, vWr.x, vWr.y, w.x) * nyPulse(f.y, vWr.z, vWr.w, w.y)); }
void main() {
  vec2 w = fwidth(vCell) * uSoft; float fe = fwidth(vE.z), fr = max(fwidth(vE.x), fwidth(vE.y));
  vec3 N = normalize(vN), al = pow(texture(tCity, vec3(vUv, floor(vP.w + 0.5))).rgb, vec3(2.2)) * vCol.rgb; float top = step(0.9, N.y), hb = vW.y - uGY, wall = (1.0 - top) * step(0.0, vP.y);
  // the roof's edge: a pale coping round it and the parapet's shade inside; the wall's: a cornice and the shade under it
  float d = min(vE.x, vE.y), ke = vE.w * (1.0 - smoothstep(0.5, 1.6, fr)) * top, kc = vE.w * wall * vP.z * (1.0 - smoothstep(0.5, 1.8, fe));
  al = mix(al, al * 0.72 * (1.0 - 0.5 * exp(-d * 0.55) * ke), top); al = mix(al, vec3(0.33, 0.315, 0.29) * (0.7 + 0.5 * vCol.a), ke * (1.0 - smoothstep(0.55, 0.55 + fr, d)));
  al *= 1.0 + kc * (0.6 * (1.0 - smoothstep(1.1, 1.1 + fe, vE.z)) - 0.55 * smoothstep(1.1, 1.1 + fe, vE.z) * exp(-max(vE.z - 1.1, 0.0) / 1.4));
  // shopfronts along the pavement
  float shop = wall * (1.0 - smoothstep(4.4, 4.7, hb)) * step(0.0, hb), sc = nyH1(vec2(floor(vCell.x * 0.5), vCol.a * 19.0)); al = mix(al, vec3(0.05, 0.055, 0.06) + 0.12 * step(0.8, sc), shop * 0.8);
  vec2 sh = nycShade(vW, N); float ndl = max(dot(N, uSunDir), 0.0);
  float mx = nyPulse(fract(vCell.x), vWr.x, vWr.y, w.x) * nyPulse(fract(vCell.y), vWr.z, vWr.w, w.y) * wall;
  float pane = nyH1(floor(vCell) + vCol.a * 7.0); al *= 1.0 - mx * (0.1 + 0.25 * pane) * (1.0 - smoothstep(0.4, 1.2, w.x));   // blinds up or down
  // after dark an unlit wall is a cool dark shape: its own colour nearly gone
  float lu = dot(al, vec3(0.3, 0.59, 0.11)); vec3 a0 = al; al = mix(al, mix(al, vec3(lu), 0.55) * 0.5, uNight);
  vec3 c = al * (uSunL * ndl * sh.x + mix(uGnd, uSkyA, N.y * 0.5 + 0.5) * sh.y);
  c += al * uSunL * 0.1 * (1.0 - top) * (1.0 - ndl) * sh.y;   // light bounced off the roofs and walls opposite
  // the glass: the sky in it, each pane set a hair differently; lower down it holds the buildings across the street
  { vec3 V = normalize(vW - cameraPosition), R = reflect(V, N); R.y += (pane - 0.5) * 0.07 * (1.0 - smoothstep(0.4, 1.2, w.x)); float e = R.y, s = pow(max(dot(normalize(R.xz + 1e-5), normalize(uSunDir.xz + 1e-5)), 0.0), 3.0);
    vec3 sky = mix(mix(uHazeCol, uHazeSun, s), uSkyZ, smoothstep(0.0, 0.5, e)) * mix(0.4, 1.0, smoothstep(-0.05, 0.05, e)); float f5 = pow(1.0 - clamp(dot(-V, N), 0.0, 1.0), 5.0), gk = vP.x * mix(0.65, 1.0, mx) * wall;
    float occ = mix(0.35, 1.0, smoothstep(-70.0, 25.0, hb)) * mix(0.55, 1.0, sh.y); c *= 1.0 - gk * 0.35; c += sky * gk * (0.2 + 0.4 * f5) * occ * (1.0 - 0.45 * uNight); c += uSunL * pow(max(dot(R, uSunDir), 0.0), 260.0) * gk * sh.x * 3.0; }
  if (uWin > 0.0) { float off = step(fract(vCol.a * 7.13), vP.y), lo = clamp(log2(max(max(w.x, w.y) * 2.4, 1.0)), 0.0, 6.0), l0 = floor(lo), lf = smoothstep(0.25, 0.95, lo - l0);
    vec3 on = (nyWins(exp2(l0), w, off) * (1.0 - lf) + nyWins(exp2(l0 + 1.0), w, off) * lf) * wall * (1.0 - shop); c *= 1.0 - 0.6 * min(dot(on, vec3(0.4)), 1.0); c += on * uWin * uLitK;
    c += a0 * vec3(1.0, 0.66, 0.36) * exp(-max(hb, 0.0) / 24.0) * 0.16 * uNight * wall;   // the street's light on the lowest floors
    c += mix(vec3(1.0, 0.72, 0.42), vec3(0.75, 0.9, 1.0), step(0.75, sc)) * shop * step(0.3, sc) * uNight * 0.35 * (0.4 + sc); }
  if (uFloodK > 0.0) { float tb = 268.0 + 24.0 * step(292.0, hb) + 14.0 * step(306.0, hb) + 12.0 * step(318.0, hb), up = exp(-max(hb - tb, 0.0) / 9.0); c += uFlood * uFloodK * (0.16 + 1.0 * up) * (1.0 - 0.55 * mx) * (1.0 - top * 0.5); }
  c = mix(c, vFog.rgb, vFog.a);` + NYC_OUT + ' }';
const nycFacs = {};
function nycFacMat(name, k, o) { o = o || {}; const U = NY.cityU, tc = new THREE.Color(o.color === undefined ? 0xffffff : o.color);
  return nycMat(name, { vs: NYC_FAC_VS(), fs: NYC_FAC_FS(), defines: o.inst ? { NYI: '' } : {}, side: THREE.DoubleSide,
    uniforms: { uKind: { value: NYC_KIND[k] || 0 }, uTint: { value: tc }, uTs: { value: o.ts || 1 }, uLitF: { value: o.lit === undefined ? 1 : o.lit }, uFlood: o.flood || U.uNoFlood, uFloodK: o.floodK || U.uNoFloodK } }); }
// three faces: the top, one x side, one z side (six triangles a building)
function nycBox3() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 1, 1, 1, 1, 1, 1, 1, -1, -1, 1, -1, 1, 0, 1, 1, 0, -1, 1, 1, -1, 1, 1, 1, -1, 0, 1, 1, 0, 1, 1, 1, 1, -1, 1, 1], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 8, 10, 11]); return g; }
// list: { kind: [[cx, y0, cz, w, h, d, [r, g, b]], ...] } as nyCity makes it
function nycCity(list) { const geo = nycBox3(), all = [], R = nyRng(3301), m = nycFacMat('nyCityM', 'fBrick', { inst: true }); NY.city = [];
  for (const k in list) for (const b of list[k]) { all.push(b.concat(NYC_KIND[k])); NY.hb.push([b[0], b[2], b[3], b[5], b[1] + b[4] - NY.GY]); }
  // the plant on the roofs you look down on: fans, tanks and housings with the gravel between them
  for (const b of all.slice()) { const r = Math.hypot(b[0], b[2]); if (r > 460 || b[3] < 14 || b[5] < 14 || b[4] < 5) continue; const n = 2 + Math.floor(R() * 4); for (let i = 0; i < n; i++) { const w = 1.6 + R() * 3.6, d = 1.6 + R() * 3.2, v = 0.55 + R() * 0.55; all.push([b[0] + (R() - 0.5) * (b[3] - w - 4), b[1] + b[4], b[2] + (R() - 0.5) * (b[5] - d - 4), w, 1.1 + R() * 2.0, d, [v, v, v * 0.97], 13]); } }
  for (const C of nyCells(all, b => [b[0], b[2]])) { const g = new THREE.InstancedBufferGeometry(); g.setIndex(geo.index); for (const n in geo.attributes) g.setAttribute(n, geo.attributes[n]); const N = C.length, a = new Float32Array(N * 3), s = new Float32Array(N * 4), t = new Float32Array(N * 4), bb = new THREE.Box3();
    C.sort((p, q) => Math.hypot(p[0], p[2]) - Math.hypot(q[0], q[2]));   // nearest first: what's behind is never shaded
    // from inside the rooms the terrace's edge hides whatever ends lower than about 15 degrees down: those go last, and are left out there
    const up = b => b[1] + b[4] > -0.28 * (Math.hypot(b[0], b[2]) + Math.max(b[3], b[5])), hi = C.filter(up), nIn = hi.length; C.push(...C.splice(0).sort((p, q) => up(q) - up(p)));
    C.forEach((b, i) => { a.set([b[0], b[1], b[2]], i * 3); s.set([b[3], b[5], b[4], b[7]], i * 4); const q = Math.sin(b[0] * 12.9898 + b[2] * 78.233) * 43758.5453; t.set([b[6][0], b[6][1], b[6][2], q - Math.floor(q)], i * 4);
      bb.expandByPoint(new THREE.Vector3(b[0] - b[3] / 2, b[1], b[2] - b[5] / 2)); bb.expandByPoint(new THREE.Vector3(b[0] + b[3] / 2, b[1] + b[4], b[2] + b[5] / 2)); });
    g.setAttribute('aC', new THREE.InstancedBufferAttribute(a, 3)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(s, 4)); g.setAttribute('aT', new THREE.InstancedBufferAttribute(t, 4)); g.instanceCount = N; g.userData.nIn = [nIn, N]; g.boundingBox = bb; g.boundingSphere = bb.getBoundingSphere(new THREE.Sphere());
    const ms = new THREE.Mesh(g, m); ms.castShadow = ms.receiveShadow = false; ms.userData.noEnv = true; ms.name = 'nyCity'; scene.add(ms); NY.city.push(ms); STATS.draws++; STATS.tris += N * 6; }
  NY.nBuild = all.length; nycHeights(); }
// ---------- the shadows: the city's heights as a picture, then how high the shade reaches at each spot ----------
function nycHeights() { const { x, z, s, n } = NYC_SH, H = new Float32Array(n * n), k = n / s;
  for (const [cx, cz, w, d, h] of NY.hb) { const i0 = Math.max(0, Math.round((cx - w / 2 - x) * k)), i1 = Math.min(n, Math.round((cx + w / 2 - x) * k)), j0 = Math.max(0, Math.round((cz - d / 2 - z) * k)), j1 = Math.min(n, Math.round((cz + d / 2 - z) * k)); for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) if (H[j * n + i] < h) H[j * n + i] = h; }
  // the average height round each spot (about 55 m), for how much sky it sees
  const blur = (A, B, di, dj, r) => { for (let a = 0; a < n; a++) { let t = 0; const at = i => A[di ? a * n + i : i * n + a]; for (let i = -r; i <= r; i++) t += at(clamp(i, 0, n - 1)); for (let i = 0; i < n; i++) { B[di ? a * n + i : i * n + a] = t / (2 * r + 1); t += at(Math.min(n - 1, i + r + 1)) - at(Math.max(0, i - r)); } } };
  const A = new Float32Array(n * n), B = new Float32Array(n * n); blur(H, A, 1, 0, 6); blur(A, B, 0, 1, 6); blur(B, A, 1, 0, 6); blur(A, B, 0, 1, 6);
  const D = new Uint16Array(n * n * 4), tH = THREE.DataUtils.toHalfFloat; for (let i = 0; i < n * n; i++) { D[i * 4] = tH(H[i]); D[i * 4 + 1] = tH(B[i]); }
  const t = new THREE.DataTexture(D, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  const rt = () => new THREE.WebGLRenderTarget(n, n, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: THREE.HalfFloatType, depthBuffer: false, stencilBuffer: false });
  // each pass doubles the reach: the shade at p is the highest of what stands towards the sun, less how far the light has come down on the way
  const m = new THREE.ShaderMaterial({ uniforms: { tA: { value: t }, uO: { value: new THREE.Vector2() }, uDr: { value: 0 }, uF: { value: 0 } }, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tA; uniform vec2 uO; uniform float uDr; uniform float uF; varying vec2 vUv; void main(){ vec4 a = texture2D(tA, vUv), b = texture2D(tA, vUv + uO); float s = b.r - uDr; gl_FragColor = vec4(uF > 0.5 ? s : max(a.r, s), a.g, 0.0, 1.0); }' });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), sc = new THREE.Scene(); q.frustumCulled = false; sc.add(q);
  NY.shd = { t, m, sc, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), rt: [rt(), rt(), rt(), rt()], cur: 2, last: new THREE.Vector3(0, -1, 0), job: null, f: 1 }; const U = NY.cityU; U.tSh.value = U.tSh1.value = NY.shd.rt[2].texture; }
const NYC_PASS = 10;
function nycPass(S, k) { const J = S.job, u = S.m.uniforms, L = NYC_SH.s / NYC_SH.n * Math.pow(2, Math.max(0, k - 1)), last = k === NYC_PASS - 1; u.tA.value = k ? S.rt[(k - 1) % 2].texture : S.t; u.uF.value = k ? 0 : 1; u.uO.value.set(J.x * L / NYC_SH.s, J.z * L / NYC_SH.s); u.uDr.value = L * J.t;
  const pr = renderer.getRenderTarget(), sa = renderer.shadowMap.autoUpdate, xr = renderer.xr.enabled; renderer.shadowMap.autoUpdate = false; renderer.xr.enabled = false; renderer.setRenderTarget(last ? S.rt[J.to] : S.rt[k % 2]); renderer.render(S.sc, S.cam); renderer.setRenderTarget(pr); renderer.shadowMap.autoUpdate = sa; renderer.xr.enabled = xr; }
// a couple of passes a frame, then the new shade fades in over the old, so shadows glide instead of stepping
function nycShadow(sd, dt, snap) { const S = NY.shd, U = NY.cityU; if (!S || sd.y < -0.03) return; const h = Math.hypot(sd.x, sd.z) || 1e-4, start = () => { S.last.copy(sd); S.job = { x: sd.x / h, z: sd.z / h, t: Math.max(sd.y, 0.012) / h, k: 0, to: S.cur === 2 ? 3 : 2 }; };
  const done = () => { U.tSh.value = S.rt[S.cur].texture; S.cur = S.job.to; U.tSh1.value = S.rt[S.cur].texture; S.f = 0; U.uShF.value = 0; S.job = null; };
  if (snap) { if (sd.angleTo(S.last) > 0.0005) { start(); for (let k = 0; k < NYC_PASS; k++) nycPass(S, k); done(); } S.f = 1; U.uShF.value = 1; return; }
  if (S.f < 1) { S.f = Math.min(1, S.f + dt / (XR.on ? 1.5 : 0.6)); U.uShF.value = S.f; return; }
  if (!S.job && sd.angleTo(S.last) > 0.0035) start(); if (S.job) { for (let i = 0; i < 2 && S.job.k < NYC_PASS; i++) nycPass(S, S.job.k++); if (S.job.k >= NYC_PASS) done(); } }
// ---------- the ground and the water: 113's own drawing of the streets and the rivers, lit here ----------
const NYC_PLAIN_VS = `varying vec3 vWPos; varying vec3 vN; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWPos = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
const NYC_PLAIN_P = 'varying vec3 vWPos; varying vec3 vN; uniform float uTime; uniform vec3 uSunCol;\n' + NYC_FOG;
function nycGround(n, am, side) { const U = NY.cityU; return nycMat(n, { side, vs: NYC_PLAIN_VS, uniforms: { uG0: { value: new THREE.Vector2(NY.X0, NY.Y0) } },
  fs: NYC_PLAIN_P + NYC_LIT + NY_GROUND_FS + `void main() { vec4 diffuseColor = vec4(1.0); vec3 NY_GLOW = vec3(0.0);\n` + am + `\nvec3 N = normalize(vN); vec2 sh = nycShade(vWPos, N); vec3 c = diffuseColor.rgb * (uSunL * max(dot(N, uSunDir), 0.0) * sh.x + mix(uGnd, uSkyA, N.y * 0.5 + 0.5) * sh.y) + NY_GLOW; vec4 fg = nycFog(vWPos); c = mix(c, fg.rgb, fg.a);` + NYC_OUT + ' }' }); }
function nycWater(pars, ae) { return nycMat('nyWater', { vs: NYC_PLAIN_VS, fs: NYC_PLAIN_P + pars + `void main() { vec4 diffuseColor = vec4(0.012, 0.021, 0.026, 1.0); vec3 totalEmissiveRadiance = vec3(0.0);\n` + ae + `\nvec3 c = diffuseColor.rgb * uSkyZ * 2.0 + totalEmissiveRadiance; vec4 fg = nycFog(vWPos); c = mix(c, fg.rgb, fg.a);` + NYC_OUT + ' }' }); }
// ---------- plain things out there (bulkheads, spires, cars, trees): one colour, the same light ----------
function nycPlain(name, color, o) { o = o || {}; return nycMat(name, { side: o.flip ? THREE.DoubleSide : o.side, defines: Object.assign({}, o.inst ? { NYI: '' } : {}, o.vc ? { NYV: '' } : {}, o.flip ? { NYF: '' } : {}), uniforms: { uCol: { value: new THREE.Color(color) }, uEm: { value: new THREE.Color(0, 0, 0) }, uMe: { value: o.metal || 0 } },
  vs: `varying vec3 vWPos; varying vec3 vN; varying vec3 vC; uniform vec3 uCol;
#ifdef NYV
attribute vec3 color;
#endif
#ifdef NYF
attribute vec3 aFl;
#endif
void main() { vC = uCol; mat4 M = modelMatrix; vec3 p = position, n = normal;
#ifdef NYI
  M = modelMatrix * instanceMatrix;
#ifdef USE_INSTANCING_COLOR
  vC *= instanceColor;
#endif
#endif
#ifdef NYV
  vC *= color;
#endif
#ifdef NYF
  vec3 w0 = (M * vec4(p, 1.0)).xyz, n0 = mat3(M) * n; if (dot(n0, cameraPosition - w0) < 0.0) { p += aFl; n = -n; }
#endif
  vec4 w = M * vec4(p, 1.0); vWPos = w.xyz; vN = normalize(mat3(M) * n); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fs: NYC_PLAIN_P + NYC_LIT + `varying vec3 vC; uniform vec3 uEm; uniform float uMe; uniform vec3 uSkyZ; uniform float uNight; void main() { vec3 N = normalize(vN); vec2 sh = nycShade(vWPos, N); vec3 V = normalize(vWPos - cameraPosition), R = reflect(V, N);
  vec3 c = vC * (uSunL * max(dot(N, uSunDir), 0.0) * sh.x + mix(uGnd, uSkyA, N.y * 0.5 + 0.5) * sh.y) * (1.0 - 0.5 * uMe) * (1.0 - 0.5 * uNight) + uEm * (0.35 + 0.75 * abs(N.x) + 0.25 * N.y); c += vC * uMe * (mix(uHazeCol, uSkyZ, smoothstep(0.0, 0.5, R.y)) * 0.7 * (1.0 - 0.5 * uNight) + uSunL * pow(max(dot(R, uSunDir), 0.0), 24.0) * 1.2 * sh.x); vec4 fg = nycFog(vWPos); c = mix(c, fg.rgb, fg.a);` + NYC_OUT + ' }' }); }
// a car seen from far above: body, dark glass, roof; three faces a box (aFl moves a face to the box's other side when that's the one towards you)
function nycCarG() { const P = [], N = [], C = [], F = [], I = [], q = (v, n, c, f) => { const o = P.length / 3; for (const a of v) { P.push(...a); N.push(...n); C.push(c, c, c); F.push(...f); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  const box = (x, z, y0, y1, dz, ct, cs) => { q([[-x, y1, z + dz], [x, y1, z + dz], [x, y1, -z + dz], [-x, y1, -z + dz]], [0, 1, 0], ct, [0, 0, 0]); q([[x, y0, z + dz], [x, y0, -z + dz], [x, y1, -z + dz], [x, y1, z + dz]], [1, 0, 0], cs, [-2 * x, 0, 0]); q([[-x, y0, z + dz], [x, y0, z + dz], [x, y1, z + dz], [-x, y1, z + dz]], [0, 0, 1], cs, [0, 0, -2 * z]); };
  box(0.95, 2.3, 0.2, 0.95, 0, 1, 0.85); q([[-0.8, 1.45, 0.9], [0.8, 1.45, 0.9], [0.8, 1.45, -1.4], [-0.8, 1.45, -1.4]], [0, 1, 0], 0.92, [0, 0, 0]); const g = new THREE.BufferGeometry(); for (const [n, a] of [['position', P], ['normal', N], ['color', C], ['aFl', F]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); g.setIndex(I); return g; }
// every frame, after 115 has set the light
function nycTick(el, sd, dt, snap) { const U = NY.cityU; if (!U || !U.uSunL) return; const up = sstep(-1.0, 0.8, el), h = U.uClk.value;
  U.uSunL.value.copy(sunLight.color).multiplyScalar(sunLight.intensity * up); U.uSkyA.value.copy(hemi.color).multiplyScalar(hemi.intensity); U.uGnd.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity);
  U.uWin.value = sstep(7, -4, el); U.uPO.value = lerp(0.62, 0.16, Math.pow(clamp((h - 18.5) / 7.5, 0, 1), 0.8)); U.uPR.value = 0.5 * sstep(17.2, 20.2, h) * (1 - 0.75 * sstep(22.5, 26, h)) + 0.05; nycShadow(sd, dt || 0.016, snap); }
