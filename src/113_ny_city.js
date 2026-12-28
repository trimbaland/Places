// ===================== 113 THE MIDTOWN PENTHOUSE: THE CITY (the map of Manhattan, New Jersey and Brooklyn and Queens; the ground with
// Manhattan's streets drawn in, Central Park and Bryant Park; the rivers and the harbour; the façade materials with lit windows and the sky in
// the glass; some twelve thousand buildings as instanced boxes; water towers; our own tower) =====================
// Coordinates: grid (gx west of Fifth Avenue, gy north of 34th Street) as in 111; shore polygons were worked out from real latitudes and
// longitudes through nyLL's rotation. Everything below the terrace is instanced or merged, and nothing out there casts a shadow.
const NY_MAN = [[2150, 9000], [2077, 5099], [2052, 2241], [2076, 893], [2134, -218], [1900, -700], [1754, -1201], [1500, -2000], [970, -2926], [800, -3700], [698, -4376], [450, -5100], [-41, -5708], [-443, -5738],
  [-700, -5450], [-1002, -4833], [-1400, -4400], [-1795, -4005], [-2599, -3368], [-2550, -2600], [-2107, -1609], [-1474, -815], [-1300, 0], [-1192, 736], [-1240, 1400], [-1317, 2077], [-1277, 5104], [-1300, 9000]];
const NY_NJ = [[3500, 12000], [3558, 5476], [3650, 2500], [3728, 49], [3300, -900], [2818, -2114], [2300, -3600], [1847, -5101], [2100, -6200], [2697, -7137], [2400, -9000], [3500, -14000], [30000, -14000], [30000, 12000]];
const NY_LI = [[-2100, 12000], [-2125, 3923], [-2071, 716], [-2657, -865], [-3043, -2431], [-3133, -4160], [-1993, -4538], [-1760, -5683], [-1712, -8378], [-1400, -11000], [-1600, -15000], [-30000, -15000], [-30000, 12000]];
const NY_RI = [[-1470, 450], [-1560, 420], [-1690, 3500], [-1620, 3560]];
const NY_GOV = (() => { const P = []; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; P.push([-800 + Math.cos(a) * 420, -7042 + Math.sin(a) * 300]); } return P; })();
const NY_LIB = (() => { const P = []; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; P.push([1229 + Math.cos(a) * 110, -8203 + Math.sin(a) * 80]); } return P; })();
function nyInPoly(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; }
const nyGP = P => P.map(([gx, gy]) => nyG(gx, gy));
function nyCityInit() { NY.cityU = { uNight: { value: 0 }, uLitK: { value: 0.5 }, uClk: { value: 20 }, uTrafK: { value: 0 }, uSkyZ: { value: new THREE.Color(0.2, 0.3, 0.5) }, uStreetK: { value: 1 }, uNoFlood: { value: new THREE.Color(0, 0, 0) }, uNoFloodK: { value: 0 } }; }
// ---------- GLSL shared by the city's materials ----------
const NY_GL = `
float nyH1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float nyVN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(nyH1(i), nyH1(i + vec2(1.0, 0.0)), f.x), mix(nyH1(i + vec2(0.0, 1.0)), nyH1(i + vec2(1.0, 1.0)), f.x), f.y); }
float nyPulse(float x, float a, float b, float w) { w = max(w, 1e-4); return (clamp(x + 0.5 * w, a, b) - clamp(x - 0.5 * w, a, b)) / w; }
float nyPI(float x, float P, float D) { return floor(x / P) * D + min(fract(x / P) * P, D); }
float nyPT(float x, float P, float D, float w) { w = max(w, 1e-4); return (nyPI(x + 0.5 * w, P, D) - nyPI(x - 0.5 * w, P, D)) / w; }
float nyBand(float d, float a, float b, float w) { return nyPulse(d, a, b, w); }
`;
// ---------- the façades: Ollie's nine Manhattan tiles. Each tile is four bays and two storeys (glass: five or six mullion bays); the UVs come from
// the box's own metres (instanced or merged), so storeys line up from the street. Lit windows after dusk (warm flats, cool offices), the sky and the
// sun in the glass, roofs from the rooftop tile ----------
const NY_FAC = {
  fBrick: { t: 'nyFBrickT', tw: 12.8, th: 7.0, b: [4, 2], w: [0.22, 0.78, 0.12, 0.72], g: 0.04, lit: 0.34, cool: 0.12, o: 0.12, fb: 0x8a4a38 },
  fLime: { t: 'nyFLimeT', tw: 13.2, th: 7.4, b: [4, 2], w: [0.25, 0.75, 0.12, 0.7], g: 0.06, lit: 0.32, cool: 0.2, o: 0.45, fb: 0xc8bca8 },
  fGlassB: { t: 'nyFGlassBT', tw: 7.6, th: 8.0, b: [5, 2], w: [0.04, 0.96, 0.05, 0.95], g: 0.85, lit: 0.42, cool: 0.78, o: 0.92, fb: 0x5a7088 },
  fGlassD: { t: 'nyFGlassDT', tw: 9.0, th: 8.0, b: [6, 2], w: [0.06, 0.94, 0.25, 0.95], g: 0.65, lit: 0.4, cool: 0.7, o: 0.8, fb: 0x3a3028 },
  fDeco: { t: 'nyFDecoT', tw: 12.0, th: 7.6, b: [4, 2], w: [0.3, 0.7, 0.1, 0.75], g: 0.08, lit: 0.36, cool: 0.4, o: 0.5, fb: 0xc8a878 },
  fEsb: { t: 'nyFEsbT', tw: 10.0, th: 7.8, b: [4, 2], w: [0.25, 0.75, 0.2, 0.8], g: 0.16, lit: 0.4, cool: 0.55, o: 0.95, fb: 0xc0b8a8 },
  fGrid: { t: 'nyFGridT', tw: 12.0, th: 8.0, b: [4, 2], w: [0.15, 0.85, 0.12, 0.82], g: 0.18, lit: 0.44, cool: 0.8, o: 0.85, fb: 0xd0ccc4 } };
const NY_FAC_VP = 'varying vec3 vObjN; varying float vSeed; varying float vTop; uniform vec2 uTile; uniform float uGY;\n';
const NY_FAC_VM = `{
#ifdef USE_INSTANCING
  mat4 nyIM = instanceMatrix;
#else
  mat4 nyIM = mat4(1.0);
#endif
  vec3 sc = vec3(length(nyIM[0].xyz), length(nyIM[1].xyz), length(nyIM[2].xyz)), P = position * sc, N = normalize(objectNormal);
  vec3 T = abs(N.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : normalize(vec3(N.z, 0.0, -N.x));
  vSeed = fract(sin(dot(nyIM[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
  vUv = vec2((dot(P, T) + vSeed * 37.0) / uTile.x, (nyIM[3].y + P.y - uGY) / uTile.y); vObjN = N; vTop = step(0.9, N.y); }
`;
const NY_FAC_FP = 'uniform sampler2D tRoof; uniform vec2 uBays; uniform vec4 uWinR; uniform float uGlass; uniform float uLitF; uniform float uCoolF; uniform float uNight; uniform float uLitK; uniform vec3 uSkyZ; uniform float uSoft; uniform vec3 uFlood; uniform float uFloodK; uniform float uClk; uniform float uOffice; uniform float uGY;\nvarying vec3 vObjN; varying float vSeed; varying float vTop;\n' + NY_GL + `
vec3 nySkyR(vec3 R) { float e = clamp(R.y, -0.3, 1.0), s = pow(max(dot(normalize(R.xz + 1e-5), normalize(uSunDir.xz + 1e-5)), 0.0), 3.0); vec3 hz = mix(uHazeCol, uHazeSun, s);
  return mix(hz, uSkyZ, smoothstep(0.0, 0.55, e)) * mix(1.0, 0.45, step(e, 0.0)); }
`;
const NY_FAC_AM = `{ vec3 rc = pow(texture2D(tRoof, vWPos.xz / 24.0 + vSeed).rgb, vec3(2.2)); diffuseColor.rgb = mix(diffuseColor.rgb, rc * (0.8 + 0.35 * vSeed), vTop); }`;
// Ollie's roofs sheet (3 x 2): each building takes one of the six by its seed; the gradients are the unwrapped ones, so the tile's edges don't sparkle
const NY_FAC_AM2 = `{ vec2 q = vWPos.xz / 17.0 + vSeed * 7.0, f = fract(q); float ci = floor(fract(vSeed * 13.7) * 5.999); vec2 cz = vec2(1.0 / 3.0, 0.5), o = vec2(mod(ci, 3.0), floor(ci / 3.0));
  vec3 rc = textureGrad(tRoof, (o + 0.02 + f * 0.96) * cz, dFdx(q) * cz, dFdy(q) * cz).rgb; rc = pow(rc, vec3(2.2)); diffuseColor.rgb = mix(diffuseColor.rgb, rc * (0.55 + 0.3 * vSeed), vTop); }`;
const NY_FAC_AE = `{ vec2 cell = vUv * uBays, ci = floor(cell), f = fract(cell), w = fwidth(cell) * uSoft;
  float h = nyH1(ci * vec2(1.0, 1.31) + vSeed * 91.7), h2 = nyH1(ci * vec2(1.73, 0.61) + vSeed * 37.3), roof = 1.0 - vTop;
  float mx = nyPulse(f.x, uWinR.x, uWinR.y, w.x), my = nyPulse(f.y, uWinR.z, uWinR.w, w.y), m = mx * my * roof, ax = uWinR.y - uWinR.x, ay = uWinR.w - uWinR.z;
  // who is in: each block is offices or flats (its seed against the façade's share of offices). Offices light whole floors, in long runs, and go
  // dark floor by floor through the evening (most between seven and eleven; a few stay on all night). Flats light window by window, each between
  // its own hours: fullest around nine, thinning towards one. So the city changes slowly while you watch
  float on = 0.0, halo = 0.0, off = 0.0; vec3 wc = vec3(0.0);
  if (uNight > 0.0 && uLitF > 0.0) {   // v84: the lit windows only once it's dark (a uniform test: most of this shader's work)
  off = step(fract(vSeed * 7.13), uOffice);
  float tO = clamp((uClk - 18.0) / 9.0, 0.0, 1.0), tq = pow(tO, 0.6);
  float fh = nyH1(vec2(ci.y, vSeed * 53.1)), fh2 = nyH1(vec2(ci.y * 1.7 + 3.1, vSeed * 17.3));
  float floorOn = max(step(tq, fh), step(fh2, 0.07)), runL = 2.0 + floor(fh2 * 6.0), rh = nyH1(vec2(floor((ci.x + fh * 11.0) / runL), ci.y + vSeed * 7.7)), runOn = step(0.3, rh);
  float brO = (0.45 + 0.4 * fh2) * (0.55 + 0.45 * fract(rh * 7.1)) * (0.85 + 0.3 * h), litO = floorOn * runOn * step(0.1, h2);   // a lit floor: runs of desks lit, some dark, each run its own brightness
  float occ = step(fract(h * 5.31 + h2 * 2.17), 0.56), litR = occ * step(17.4 + 2.6 * h, uClk) * step(uClk, 21.0 + 5.0 * pow(h2, 1.5));
  float cat = fract(h2 * 9.71), brR = 0.25 + 0.45 * step(0.4, cat) + 0.6 * step(0.9, cat) + 1.3 * step(0.98, cat);   // behind curtains, warm, bright, the odd very bright one
  float lit = mix(litR, litO, off), br = mix(brR, brO, off);
  vec3 cR = mix(vec3(0.93, 0.62, 0.3), vec3(0.82, 0.8, 0.74), step(0.86, fract(h * 3.7)));
  cR = mix(cR, vec3(0.42, 0.56, 1.0) * (0.7 + 0.3 * sin(uTime * 7.0 + h * 40.0) * sin(uTime * 2.3 + h * 17.0)), step(0.965, fract(h2 * 4.3)));   // a television
  vec3 cO = mix(vec3(0.7, 0.78, 0.92), vec3(0.95, 0.8, 0.58), step(0.75 + 0.15 * uCoolF, fract(fh2 * 3.3))); wc = mix(cR, cO, off);
  // once windows are smaller than a pixel along a floor, each floor keeps its own average (stable bands on the towers); once the floors are too,
  // the wall keeps the city's average for the hour
  float pO = 1.0 - 0.93 * tq, pR = 0.56 * clamp((uClk - 17.4) / 2.6, 0.0, 1.0) * (1.0 - pow(clamp((uClk - 21.0) / 5.0, 0.0, 1.0), 0.6667));
  float sx = smoothstep(0.18, 0.55, w.x), sy = smoothstep(0.18, 0.55, w.y);   // windows of three pixels or fewer already blend towards their averages (headset stability)
  float onW = lit * br * m * (0.7 + 0.45 * f.y), onRow = mix(pR * 0.62, floorOn * 0.7 * 0.9 * (0.45 + 0.4 * fh2) * 0.775, off) * ax * my * roof * 0.83, onWall = mix(pR * 0.62, pO * 0.7 * 0.9 * 0.65 * 0.775, off) * ax * ay * roof * 0.83;
  vec2 dc = max(abs(f - vec2(uWinR.x + uWinR.y, uWinR.z + uWinR.w) * 0.5) - vec2(ax, ay) * 0.5, 0.0);
  halo = lit * step(1.2, br) * exp(-dot(dc, dc) * 60.0) * (1.0 - m) * 0.3 * (1.0 - sx) * roof;   // the brightest windows glow onto their frames
  // (the averages are held a little under the true mean: far walls read as dark towers sown with light rather than as glowing brown blocks)
  on = (mix(mix(onW, onRow * mix(1.0, 0.75, sx), sx), onWall * 0.62, sy) + halo) * uNight * step(0.001, uLitF); }
  // the night: unlit walls go dark, flatter and a touch cooler, so the windows carry the towers; the lowest floors catch the street's light
  vec3 a0 = diffuseColor.rgb; float lu = dot(a0, vec3(0.3, 0.59, 0.11)), hb = vWPos.y - uGY;
  diffuseColor.rgb = mix(a0, mix(mix(a0, vec3(lu), 0.6), vec3(0.16), 0.4) * vec3(0.86, 0.92, 1.06) * 0.3, uNight);
  totalEmissiveRadiance += wc * on * uLitK + a0 * vec3(1.0, 0.7, 0.44) * exp(-max(hb, 0.0) / 26.0) * 0.07 * uNight * roof;
  if (uGlass > 0.0) { vec3 Nw = normalize(inverseTransformDirection(normal, viewMatrix)), V = normalize(vWPos - cameraPosition), R = reflect(V, Nw);
  float fr = min(0.04 + 0.96 * pow(1.0 - clamp(dot(-V, Nw), 0.0, 1.0), 5.0), 0.42), gk = uGlass * mix(1.0, m, 0.5) * roof * (1.0 - min(on * 2.0, 0.85));
  // glass at night still mirrors the city's glow in the sky, so the glass towers read as dark mirrors, not dead walls
  totalEmissiveRadiance += nySkyR(R) * fr * gk * (1.0 - uNight * mix(0.8, 0.42, uGlass)) + uSunCol * pow(max(dot(R, uSunDir), 0.0), 500.0) * gk * 2.5;
  diffuseColor.rgb *= 1.0 - gk * fr * 0.55; }
  // floodlights (the Empire State Building's crown): each setback's lamps wash the tier above it, brightest at its foot, the piers brighter than the
  // recessed windows, so the stepped form shows through the colour
  if (uFloodK > 0.0) { float tb = 268.0 + 24.0 * step(292.0, hb) + 14.0 * step(306.0, hb) + 12.0 * step(318.0, hb), up = exp(-max(hb - tb, 0.0) / 7.0);
  totalEmissiveRadiance += uFlood * uFloodK * (0.1 + 1.0 * up) * (1.0 - 0.6 * m) * (1.0 - vTop * 0.6) * (0.5 + 0.5 * dot(a0, vec3(0.33))); } }`;
// one façade material (inst: for an InstancedMesh; flood: a floodlit crown, its colour in uFlood)
function nyFacMat(name, k, o) { o = o || {}; const F = NY_FAC[k], T = TEX[F.t], U = NY.cityU;
  const p = { tile: 1, roughness: F.g > 0.5 ? 0.22 : 0.86, metalness: 0, envMapIntensity: 0, cast: false, receive: !!o.receive }; if (T) p.map = T.map; else p.color = F.fb; if (o.color !== undefined) p.color = o.color;
  const m = stdMat(name, p, { noWet: true, key: 'nyfac' + name, vertPars: NY_FAC_VP, vertMain: NY_FAC_VM, fragPars: NY_FAC_FP, afterMap: artHas('roofs') ? NY_FAC_AM2 : NY_FAC_AM, afterEmissive: NY_FAC_AE, noSpecAA: true,
    extraUniforms: { tRoof: { value: artHas('roofs') ? artTex('roofs') : TEX.nyRoofT ? TEX.nyRoofT.map : null }, uTile: { value: new THREE.Vector2(F.tw * (o.ts || 1), F.th * (o.ts || 1)) }, uBays: { value: new THREE.Vector2(F.b[0], F.b[1]) }, uWinR: { value: new THREE.Vector4(...F.w) },
      uGlass: { value: o.glass === undefined ? F.g : o.glass }, uLitF: { value: o.lit === undefined ? F.lit : o.lit }, uCoolF: { value: F.cool }, uNight: U.uNight, uLitK: U.uLitK, uSkyZ: U.uSkyZ, uSoft: SHU.uSoft, uGY: { value: NY.GY },
      uFlood: o.flood || U.uNoFlood, uFloodK: o.floodK || U.uNoFloodK, uClk: U.uClk, uOffice: { value: o.office === undefined ? F.o : o.office } } });
  m.extensions = { derivatives: true }; return m; }
// ---------- the ground: Manhattan's streets drawn in the land's top in grid coordinates (asphalt, lane dashes, crosswalks, kerbs and pavements,
// street lights after dark), the parks; elsewhere a far city of blocks and lights ----------
const NY_GROUND_FS = 'uniform float uNight; uniform float uSoft; uniform float uStreetK; uniform vec2 uG0; uniform float uTrafK;\n' + NY_GL + `
float nyAveD(float gx) { float d = 1e5; d = min(d, abs(gx + 1081.0) - 15.2); d = min(d, abs(gx + 852.0) - 15.2); d = min(d, abs(gx + 636.0) - 15.2); d = min(d, abs(gx + 478.0) - 15.2); d = min(d, abs(gx + 318.0) - 21.3); d = min(d, abs(gx + 158.0) - 15.2);
  d = min(d, abs(gx) - 15.2); d = min(d, abs(gx - 311.0) - 15.2); d = min(d, abs(gx - 622.0) - 15.2); d = min(d, abs(gx - 896.0) - 15.2); d = min(d, abs(gx - 1170.0) - 15.2); d = min(d, abs(gx - 1444.0) - 15.2); d = min(d, abs(gx - 1718.0) - 15.2); d = min(d, abs(gx - 1960.0) - 22.0); return d; }
// the nearest avenue's centre line and its traffic: +1 uptown, -1 downtown, 0 both ways
vec2 nyAveC(float gx) { float b = 1e5; vec2 r = vec2(0.0);
  #define NYA(c, d) { float e = abs(gx - c); if (e < b) { b = e; r = vec2(c, d); } }
  NYA(-1081.0, 1.0) NYA(-852.0, -1.0) NYA(-636.0, 1.0) NYA(-478.0, -1.0) NYA(-318.0, 0.0) NYA(-158.0, 1.0) NYA(0.0, -1.0) NYA(311.0, 1.0) NYA(622.0, -1.0) NYA(896.0, 1.0) NYA(1170.0, -1.0) NYA(1444.0, 1.0) NYA(1718.0, 0.0) NYA(1960.0, 0.0)
  return r; }
float nySeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
float nyIsW(float n) { float w = 0.0; w = max(w, step(abs(n - 14.0), 0.1)); w = max(w, step(abs(n - 23.0), 0.1)); w = max(w, step(abs(n - 34.0), 0.1)); w = max(w, step(abs(n - 42.0), 0.1)); w = max(w, step(abs(n - 57.0), 0.1)); w = max(w, step(abs(n - 59.0), 0.1)); w = max(w, step(abs(n - 72.0), 0.1)); w = max(w, step(abs(n - 79.0), 0.1)); w = max(w, step(abs(n - 86.0), 0.1)); w = max(w, step(abs(n - 96.0), 0.1)); return w; }
`;
const NY_GROUND_AM = `{ vec2 g = vWPos.xz + uG0; float gx = g.x, gy = g.y; vec2 fw = vec2(fwidth(gx), fwidth(gy)) * uSoft + 1e-3;
  float n = floor(gy / 80.4 + 0.5), ds = abs(gy - n * 80.4), hw = 9.15 + 6.1 * nyIsW(n + 34.0);
  float rS = ds - hw, rA = nyAveD(gx), rB = min(min(nySeg(g, vec2(180.0, -1608.0), vec2(311.0, 0.0)), nySeg(g, vec2(311.0, 0.0), vec2(622.0, 920.0))), nySeg(g, vec2(622.0, 920.0), vec2(896.0, 2010.0))) - 12.0;
  float road = min(min(rS, rA), rB), fr = max(fw.x, fw.y);
  float inRoad = 1.0 - smoothstep(-fr, fr, road), walk = (1.0 - inRoad) * (1.0 - smoothstep(4.4 - fr, 4.4 + fr, road));
  float nz = nyVN(g * 0.11) * 0.6 + nyVN(g * 0.9) * 0.4;
  vec3 asph = vec3(0.075, 0.075, 0.08) * (0.85 + 0.3 * nz), pave = vec3(0.36, 0.35, 0.33) * (0.9 + 0.2 * nz), plot = vec3(0.24, 0.23, 0.22) * (0.85 + 0.3 * nz);
  vec3 c = mix(mix(plot, pave, walk), asph, inRoad);
  // the avenues' lane dashes (3.3 m lanes, 3 m on and 9 m off), the crosswalks' bars on both roadways
  float onAve = step(rA, 0.0) * step(0.0, rS), lane = onAve * nyPT(gx + 1.65, 3.3, 0.14, fw.x) * nyPT(gy, 12.0, 3.0, fw.y);
  float cwA = step(rA, 0.0) * nyBand(ds, hw + 0.6, hw + 3.6, fw.y) * nyPT(gx, 1.2, 0.6, fw.x), cwS = step(rS, 0.0) * nyBand(rA, 0.6, 3.6, fw.x) * nyPT(gy, 1.2, 0.6, fw.y);
  c = mix(c, vec3(0.62, 0.62, 0.6), clamp(lane + cwA + cwS, 0.0, 1.0) * 0.85);
  // parks: Central Park (59th to 110th, Fifth to Eighth), its Reservoir; Bryant Park's lawn and gravel; Madison Square Park
  float cp = step(15.0, gx) * step(gx, 881.0) * step(2025.0, gy) * step(gy, 6040.0);
  float res = 1.0 - smoothstep(0.95, 1.0, length((g - vec2(430.0, 4420.0)) / vec2(250.0, 330.0)));
  float bp = step(120.0, gx) * step(gx, 296.0) * step(491.0, gy) * step(gy, 634.0), bl = step(150.0, gx) * step(gx, 268.0) * step(522.0, gy) * step(gy, 604.0);
  float ms = step(-143.0, gx) * step(gx, -15.0) * step(-940.0, gy) * step(gy, -720.0);
  vec3 canopy = mix(vec3(0.05, 0.1, 0.03), vec3(0.16, 0.24, 0.07), nyVN(g * 0.05) * 0.5 + nyVN(g * 0.35) * 0.5) * (0.8 + 0.4 * nyVN(g * 1.7));
  vec3 lawn = mix(vec3(0.12, 0.22, 0.05), vec3(0.2, 0.3, 0.08), nyVN(g * 0.3)), grav = vec3(0.42, 0.38, 0.3) * (0.9 + 0.2 * nz);
  c = mix(c, mix(canopy, vec3(0.03, 0.06, 0.07), res), cp); c = mix(c, mix(grav, lawn, bl), bp); c = mix(c, canopy, ms);
  diffuseColor.rgb = c * (1.0 - 0.72 * uNight);   // after dark the streets take their light from the lamps, not the sky
  // after dark: pools under lamps every 30 m along both kerbs (brighter on the avenues), the crossings lit brighter, the shops' light spilling
  // onto the avenues' pavements in patches (the average of the patches once they're under a pixel, so nothing crawls)
  float kerb = exp(-pow(road / 3.0, 2.0)) * (1.0 - cp), poles = 0.3 + 0.7 * nyPT(gx + gy, 30.0, 9.0, max(fw.x, fw.y) * 2.0);
  float jn = (1.0 - smoothstep(-6.0, 10.0, max(rA, rS))) * (1.0 - cp);
  float sid = floor(gx / 40.0), shop = mix(step(0.38, nyH1(vec2(floor(gy / 9.0), sid))), 0.62, smoothstep(2.0, 7.0, fw.y)), shopC = step(0.75, nyH1(vec2(floor(gy / 9.0) + 3.0, sid)));
  float shL = exp(-pow((rA - 4.2) / 1.3, 2.0)) * step(0.0, rS) * (1.0 - cp);
  vec3 sl = vec3(1.0, 0.62, 0.3) * kerb * poles * (0.2 + 0.1 * step(rA, 4.0)) + vec3(1.0, 0.8, 0.6) * jn * 0.14 + mix(vec3(1.0, 0.74, 0.46), vec3(0.85, 0.88, 0.92), shopC) * shL * shop * 0.09;
  // traffic beyond the near cars: each avenue's lanes carry streams of lamps that move with the lights (progressive signals, about a minute and a
  // half a cycle). Cars coming towards you show their headlights, cars going away their tail lights; far off the lamps average into ribbons
  float far = smoothstep(820.0, 1080.0, length(vWPos.xz - cameraPosition.xz));
  vec2 av = nyAveC(gx); float xl = gx - av.x, dirL = av.y == 0.0 ? (xl < 0.0 ? 1.0 : -1.0) : av.y, li = floor(xl / 3.2 + 2.0), bk = floor(gy / 80.4);
  float tp = uTime - bk * 7.3 * dirL, T = floor(tp / 90.0) * 55.0 + min(mod(tp, 90.0), 55.0), sp = 19.0 + 15.0 * nyH1(vec2(li, bk + 0.5));
  float sAl = gy * dirL - 10.0 * T + nyH1(vec2(li * 3.1, 7.0)) * sp, fs = fw.y + 0.02;
  float head = nyPT(sAl, sp, 1.0, fs), tail = nyPT(sAl + 4.2, sp, 1.0, fs), lat = nyPT(xl + 6.4 - 0.7, 3.2, 1.8, fw.x) * (1.0 - smoothstep(6.2, 6.8, abs(xl)));
  float appr = step(0.0, dirL * (cameraPosition.z + uG0.y - gy));
  vec3 trf = (vec3(1.0, 0.92, 0.78) * head * mix(0.3, 1.0, appr) + vec3(1.0, 0.07, 0.03) * tail * mix(1.0, 0.35, appr)) * lat * step(rA, 0.0) * (1.0 - cp) * far;
  NY_GLOW = (sl + trf * 2.2 * uTrafK) * uNight * uStreetK; }`;
// the far land (New Jersey, Brooklyn and Queens, the islands): blocks of roofs and trees, its streets lit at night
const NY_CARPET_AM = `{ vec2 g = vWPos.xz; vec2 fw = fwidth(g) * uSoft + 1e-3; float nz = nyVN(g * 0.013) * 0.5 + nyVN(g * 0.09) * 0.5;
  float sx = nyPT(g.x + 8.0, 95.0, 14.0, fw.x), sz = nyPT(g.y + 5.0, 72.0, 12.0, fw.y), st = max(sx, sz);
  vec3 roofs = mix(vec3(0.2, 0.19, 0.18), vec3(0.32, 0.28, 0.25), nyVN(g * 0.11)) * (0.8 + 0.4 * nyVN(g * 0.6)), trees = mix(vec3(0.05, 0.09, 0.03), vec3(0.12, 0.18, 0.06), nyVN(g * 0.2));
  vec3 c = mix(mix(roofs, trees, smoothstep(0.55, 0.8, nyVN(g * 0.021 + 7.0)) * 0.7), vec3(0.08, 0.08, 0.085), st); diffuseColor.rgb = c * (0.85 + 0.3 * nz) * (1.0 - 0.75 * uNight);
  float dots = nyPT(g.x * 0.7 + g.y * 0.3, 34.0, 3.0, max(fw.x, fw.y) * 2.0);
  NY_GLOW = vec3(1.0, 0.68, 0.36) * st * (0.25 + 0.75 * dots) * uNight * uStreetK * 0.8 + vec3(1.0, 0.7, 0.4) * (1.0 - st) * step(0.93, nyH1(floor(g / 9.0))) * uNight * uStreetK * 0.3; }`;
function nyGroundMats() { const U = NY.cityU;
  const mk = (n, am, fb) => { const m = stdMat(n, { color: fb, roughness: 0.92, metalness: 0, tile: 1, envMapIntensity: 0, cast: false, receive: false }, { noWet: true, key: n, noSpecAA: true,
      fragPars: NY_GROUND_FS + 'vec3 NY_GLOW = vec3(0.0);\n', afterMap: am, afterEmissive: 'totalEmissiveRadiance += NY_GLOW;', extraUniforms: { uNight: U.uNight, uSoft: SHU.uSoft, uStreetK: U.uStreetK, uTrafK: U.uTrafK, uG0: { value: new THREE.Vector2(NY.X0, NY.Y0) } } });
    m.extensions = { derivatives: true }; return m; };
  mk('nyGroundM', NY_GROUND_AM, 0x404040); mk('nyGroundO', NY_CARPET_AM, 0x404040);
  stdMat('nyBulk', { color: 0x4a4744, roughness: 0.9, tile: 1, envMapIntensity: 0, cast: false, receive: false, side: THREE.DoubleSide }, { noWet: true, key: 'nyplainO' });
  stdMat('nyCliff', { color: 0x3a3a2c, roughness: 0.95, tile: 1, envMapIntensity: 0, cast: false, receive: false, side: THREE.DoubleSide }, { noWet: true, key: 'nyplainO' });
}
// ---------- the water: the Hudson, the East River and the harbour: dark green-grey, the sky in it by Fresnel, the sun's path at golden hour,
// ripples that fade below a pixel, and at night the city's light in long trembling streaks ----------
function nyWaterMat() { const U = NY.cityU;
  const m = stdMat('nyWater', { color: 0x0c1418, roughness: 0.6, metalness: 0, tile: 1, envMapIntensity: 0, cast: false, receive: false }, { noWet: true, key: 'nywater', noSpecAA: true,
    fragPars: 'uniform float uNight; uniform float uSoft; uniform vec3 uSkyZ; uniform float uStreetK;\n' + NY_GL + `
vec3 nySkyW(vec3 R) { float e = clamp(R.y, 0.0, 1.0), s = pow(max(dot(normalize(R.xz + 1e-5), normalize(uSunDir.xz + 1e-5)), 0.0), 3.0); return mix(mix(uHazeCol, uHazeSun, s), uSkyZ, smoothstep(0.0, 0.5, e)); }
`,
    afterEmissive: `{ vec3 V = normalize(vWPos - cameraPosition); float dist = length(vWPos - cameraPosition); vec2 p = vWPos.xz; float t = uTime;
  float fp = max(fwidth(p.x), fwidth(p.y)) * uSoft, k1 = 1.0 - smoothstep(0.3, 1.2, fp / 1.2), k2 = 1.0 - smoothstep(0.3, 1.2, fp / 6.0);
  vec2 dn = (vec2(nyVN(p * 0.8 + vec2(t * 0.3, t * 0.2)), nyVN(p * 0.8 + vec2(17.0 - t * 0.25, 3.0 + t * 0.31))) - 0.5) * 0.35 * k1 + (vec2(nyVN(p * 0.15 + t * 0.05), nyVN(p * 0.15 + 9.0 - t * 0.04)) - 0.5) * 0.3 * k2;
  vec3 N = normalize(vec3(dn.x, 1.0, dn.y)), R = reflect(V, N); R.y = abs(R.y);
  float fr = 0.02 + 0.98 * pow(1.0 - clamp(dot(-V, N), 0.0, 1.0), 5.0);
  totalEmissiveRadiance += nySkyW(R) * fr * 0.9 + uSunCol * pow(max(dot(R, uSunDir), 0.0), 220.0) * 1.6;
  // the city's lights trembling in the water at night (a streaky shimmer that thins out away from the shores)
  float st = nyVN(vec2(p.x * 0.08, p.y * 0.8 + t * 0.6)) * nyVN(vec2(p.x * 0.02 + 5.0, p.y * 0.15)); totalEmissiveRadiance += vec3(1.0, 0.72, 0.42) * smoothstep(0.35, 0.8, st) * uNight * uStreetK * 0.18;
  diffuseColor.rgb *= 1.0 - fr; }`, extraUniforms: { uNight: U.uNight, uSoft: SHU.uSoft, uSkyZ: U.uSkyZ, uStreetK: U.uStreetK } });
  m.extensions = { derivatives: true }; return m; }
// ---------- the land: shore polygons at street level with bulkheads down to the water, the Palisades' ridge over New Jersey ----------
function nyLand() {
  const M = MATS, B = new Builder(), Y = NY.GY, W = NY.WY;
  const land = (P, mat) => { const S = nyGP(P); B.add(nyFlatG(S), mat, mtx(0, Y, 0));
    for (let i = 0; i < S.length; i++) { const a = S[i], b = S[(i + 1) % S.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1 || Math.abs(a[0]) > 25000 || Math.abs(a[1]) > 13000) continue;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a[0], W - 1, a[1], b[0], W - 1, b[1], b[0], Y, b[1], a[0], Y, a[1]], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); B.add(g, M.nyBulk, null); } };
  land(NY_MAN, M.nyGroundM); for (const P of [NY_NJ, NY_LI, NY_RI, NY_GOV, NY_LIB]) land(P, M.nyGroundO);
  // the Palisades: a wooded cliff along the New Jersey shore north of Weehawken, about 70 m high
  { const S = []; for (let gy = 300; gy <= 11000; gy += 350) { const gx = 3728 - (3728 - 3558) * clamp((gy - 49) / (5476 - 49), 0, 1) + 180; S.push(nyG(gx, gy)); }
    const top = S.map(([x, z]) => [x + 600, z]), P = S.concat(top.slice().reverse()); B.add(nyFlatG(P), M.nyGroundO, mtx(0, Y + 70, 0));
    for (let i = 0; i < S.length - 1; i++) { const a = S[i], b = S[i + 1], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a[0], Y, a[1], a[0] + 20, Y + 70, a[1], b[0] + 20, Y + 70, b[1], b[0], Y, b[1]], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); g.computeVertexNormals(); B.add(g, M.nyCliff, null); } }
  B.build(scene, 'nyLand').forEach(m => { m.userData.noEnv = true; m.castShadow = false; m.receiveShadow = false; });
  // a disc of water 36 km round, inside the night dome (39 km), so the dome never lies over the far water
  const wg = new THREE.CircleGeometry(36000, 128); wg.rotateX(-PI / 2); const wm = new THREE.Mesh(wg, MATS.nyWater); wm.position.set(0, W, 0); wm.userData.noEnv = true; wm.receiveShadow = false; scene.add(wm); NY.water = wm;
}
// ---------- the city: every block of Manhattan's grid split into lots, heights by district; New Jersey's and Brooklyn's waterfronts;
// one InstancedMesh per façade tile (a box without its bottom); water towers on the older roofs ----------
function nyBoxNoBottom() { const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); const ix = Array.from(g.index.array); ix.splice(18, 6); g.setIndex(ix); return g; }
const NY_LANDMARK_LOTS = [];   // grid rects [gx0, gy0, gx1, gy1] kept clear for the landmarks (filled in 114 before the city is built)
function nyMedian(gx, gy, ave) { const inR = (x0, x1, y0, y1) => gx > x0 && gx < x1 && gy > y0 && gy < y1;
  if (inR(-700, 950, 560, 2050)) return ave ? 118 : 62;   // Midtown's core, 42nd to 59th
  if (inR(1300, 1850, -260, 260)) return 140;   // Hudson Yards
  if (inR(-700, 950, -80, 560)) return ave ? 80 : 46;   // the Garment District, Herald Square
  if (inR(-1200, -700, -80, 2050)) return ave ? 85 : 48;   // east Midtown, Turtle Bay
  if (inR(950, 2200, -260, 2050)) return ave ? 42 : 24;   // Hell's Kitchen, Clinton
  if (gy > 2050) return ave ? 62 : 30;   // the Upper East and West Sides
  if (gy > -1608) return ave ? 52 : 28;   // Chelsea, Flatiron, Gramercy, Murray Hill
  if (gy > -3900) return ave ? 32 : 22;   // the Village, SoHo, the Lower East Side
  return ave ? 120 : 58; }   // Tribeca and the Financial District
function nyCity() {
  const U = NY.cityU, R = nyRng(1977), list = {}, wt = [], beacons = []; for (const k in NY_FAC) list[k] = [];
  const AV = [-1081, -852, -636, -478, -318, -158, 0, 311, 622, 896, 1170, 1444, 1718, 1960], AW = { '-318': 21.3, 1960: 22 };
  const pick = (h, gy) => { const r = R(); if (h < 32) return r < 0.62 ? 'fBrick' : r < 0.9 ? 'fLime' : 'fDeco'; if (h < 85) return r < 0.32 ? 'fBrick' : r < 0.58 ? 'fLime' : r < 0.78 ? 'fDeco' : r < 0.92 ? 'fGrid' : 'fEsb';
    if (h < 170) return r < 0.22 ? 'fDeco' : r < 0.42 ? 'fGrid' : r < 0.62 ? 'fGlassD' : r < 0.85 ? 'fGlassB' : r < 0.93 ? 'fLime' : 'fEsb'; return r < 0.48 ? 'fGlassB' : r < 0.8 ? 'fGlassD' : r < 0.92 ? 'fGrid' : 'fDeco'; };
  const tint = k => { const v = 0.82 + R() * 0.3; return k === 'fBrick' ? [v * (0.95 + R() * 0.12), v * (0.9 + R() * 0.12), v * (0.88 + R() * 0.12)] : k === 'fGlassB' || k === 'fGlassD' ? [v, v * (0.98 + R() * 0.04), v * (0.97 + R() * 0.06)] : [v * 1.02, v, v * (0.92 + R() * 0.08)]; };
  // the sight lines: nothing tall may stand in front of the Empire State Building or One World Trade from the terrace, nor rise above our own floor near the tower
  const ESBs = nyLL(40.74844, -73.98566), WTCs = nyLL(40.71274, -74.01338), aE = Math.atan2(ESBs[0], -ESBs[1]), aW = Math.atan2(WTCs[0], -WTCs[1]), dE = Math.hypot(...ESBs), dW = Math.hypot(...WTCs);
  const cap = (x, z) => { const d = Math.hypot(x, z), a = Math.atan2(x, -z); let c = 300; if (d < 160) c = Math.min(c, 175); else if (d < 420) c = Math.min(c, 215);
    if (Math.abs(a - aE) < 0.075 && d < dE - 60) c = Math.min(c, (NY.GY + 140 - 1.2) * d / dE + 1.2 - NY.GY - 6); if (Math.abs(a - aW) < 0.05 && d < dW - 300) c = Math.min(c, (NY.GY + 230 - 1.2) * d / dW + 1.2 - NY.GY - 6); return c; };
  const keep = (gx0, gy0, gx1, gy1) => !NY_LANDMARK_LOTS.some(r => gx0 < r[2] && gx1 > r[0] && gy0 < r[3] && gy1 > r[1]) && !(gx1 > 255 && gx0 < 300 && gy1 > 1048 && gy0 < 1082);
  const add = (gx0, gx1, gy0, gy1, h, k, ave, far) => { const [x0, z0] = nyG(gx0, gy0), [x1, z1] = nyG(gx1, gy1), w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, t = tint(k);
    if (h > 92 && w > 18 && d > 18) { const h1 = 14 + R() * 22, f = 0.62 + R() * 0.22, ox = (R() - 0.5) * w * (1 - f) * 0.8, oz = (R() - 0.5) * d * (1 - f) * 0.8;
      list[k].push([cx, NY.GY, cz, w, h1, d, t]); if (h > 170 && R() < 0.7) { const h2 = h * (0.72 + R() * 0.1), f2 = f * (0.72 + R() * 0.12); list[k].push([cx + ox, NY.GY + h1, cz + oz, w * f, h2 - h1, d * f, t]); list[k].push([cx + ox, NY.GY + h2, cz + oz, w * f2, h - h2, d * f2, t]); }
      else list[k].push([cx + ox, NY.GY + h1, cz + oz, w * f, h - h1, d * f, t]); if (h > 150) beacons.push([cx + ox, NY.GY + h + 1.5, cz + oz]);
      list[k].push([cx + ox, NY.GY + h, cz + oz, w * f * 0.4, 4 + R() * 5, d * f * 0.45, t.map(v => v * 0.85)]); }
    else { list[k].push([cx, NY.GY, cz, w, h, d, t]); if (h > 30 && R() < 0.45) list[k].push([cx + (R() - 0.5) * w * 0.3, NY.GY + h, cz + (R() - 0.5) * d * 0.3, w * 0.35, 3 + R() * 3, d * 0.35, t.map(v => v * 0.88)]);
      // steam vents on some older roofs between about 220 m and 1.5 km (chosen by a hash of the lot, so the city's own random numbers don't change)
      { const hh = ((Math.sin(cx * 12.9898 + cz * 78.233) * 43758.5453) % 1 + 1) % 1, dd = Math.hypot(cx, cz); if (!far && hh < 0.02 && dd > 220 && dd < 1500 && h > 22 && h < 160) NY.steamAt.push([cx, NY.GY + h, cz, w, d]); }
      if (!far && h < 110 && (k === 'fBrick' || k === 'fLime' || k === 'fDeco') && R() < 0.3 && Math.hypot(cx, cz) < 2200) wt.push([cx + (R() - 0.5) * w * 0.4, NY.GY + h, cz + (R() - 0.5) * d * 0.4, 0.8 + R() * 0.5, R() * TAU]); } };
  // Manhattan: blocks between the avenues and the streets (wide streets 30 m, others 18 m), lots along each block, two rows where it's low
  for (let n = -40; n < 140; n++) { const gyA = n * 80.4, gyB = (n + 1) * 80.4, N = n + 34, NB = n + 35, wA = [14, 23, 34, 42, 57, 59, 72, 79, 86, 96].includes(N) ? 15.25 : 9.15, wB = [14, 23, 34, 42, 57, 59, 72, 79, 86, 96].includes(NB) ? 15.25 : 9.15;
    for (let i = -1; i < AV.length; i++) { const ax0 = i < 0 ? -1300 : AV[i] + (AW[AV[i]] || 15.2), ax1 = i + 1 >= AV.length ? 2200 : AV[i + 1] - (AW[AV[i + 1]] || 15.2); if (ax1 - ax0 < 20) continue;
      const by0 = gyA + wA, by1 = gyB - wB, cgx = (ax0 + ax1) / 2, cgy = (by0 + by1) / 2;
      if (!nyInPoly(NY_MAN, cgx, cgy)) continue; if (cgx > 15 && cgx < 881 && cgy > 2025 && cgy < 6040) continue; if (cgx > 15 && cgx < 296 && cgy > 491 && cgy < 634) continue; if (cgx > -143 && cgx < -15 && cgy > -940 && cgy < -720) continue;
      const [sx, sz] = nyG(cgx, cgy), dist = Math.hypot(sx, sz), far = dist > 3500, med = nyMedian(cgx, cgy, false), medA = nyMedian(cgx, cgy, true), rows = med < 70 ? 2 : 1;
      let gx = ax0; while (gx < ax1 - 4) { const atAve = gx === ax0 || ax1 - gx < 60, lw = Math.min(ax1 - gx, (far ? 34 : 18) + R() * (med > 60 ? 42 : 22)); const gx1 = ax1 - (gx + lw) < 10 ? ax1 : gx + lw;
        for (let r = 0; r < rows; r++) { const y0 = rows === 1 ? by0 : r ? (by0 + by1) / 2 : by0, y1 = rows === 1 ? by1 : r ? by1 : (by0 + by1) / 2;
          if (!keep(gx, y0, gx1, y1)) continue; if (Math.abs(cgx - 622) < 120 && Math.abs(cgy - 940) < 120 && R() < 0.5) continue;   // the bow-tie of Times Square stays open
          // Broadway cuts the blocks on its diagonal: lots on it stay open (the squares and plazas)
          const lx = (gx + gx1) / 2, ly = (y0 + y1) / 2; if (nyBwD(lx, ly) < 14) continue;
          const [px, pz] = nyG(lx, ly); let h = (atAve ? medA : med) * Math.exp((R() + R() + R() - 1.5) * 0.85); h = clamp(h, 9, 285); h = Math.min(h, cap(px, pz)); if (h < 8) continue;
          add(gx + 0.4, gx1 - 0.4, y0 + 0.4, y1 - 0.4, h, pick(h, cgy), atAve, far); } gx = gx1; } } }
  // New Jersey's and Queens's and Brooklyn's waterfronts within about 2 km of the water: low blocks, and the towers of Jersey City, Hoboken, Long Island City, Williamsburg and downtown Brooklyn
  const shoreBand = (P, gx0, gx1, gy0, gy1, step, hmed) => { for (let gy = gy0; gy < gy1; gy += step) for (let gx = gx0; gx < gx1; gx += step) { const x = gx + (R() - 0.5) * step * 0.3, y = gy + (R() - 0.5) * step * 0.3;
      if (!nyInPoly(P, x, y)) continue; const w = step * (0.55 + R() * 0.3), d = step * (0.5 + R() * 0.3), h = clamp(hmed * Math.exp((R() + R() - 1) * 0.6), 7, 60); add(x - w / 2, x + w / 2, y - d / 2, y + d / 2, h, h < 30 ? (R() < 0.6 ? 'fBrick' : 'fLime') : (R() < 0.5 ? 'fGrid' : 'fLime'), false, true); } };
  shoreBand(NY_NJ, 1800, 6200, -8000, 9000, 85, 16); shoreBand(NY_LI, -5600, -1700, -9000, 6000, 85, 14);
  const cluster = (cgx, cgy, rx, ry, n, hmin, hmax) => { for (let k = 0; k < n; k++) { const gx = cgx + (R() - 0.5) * 2 * rx, gy = cgy + (R() - 0.5) * 2 * ry, w = 28 + R() * 22, d = 26 + R() * 20, h = hmin + Math.pow(R(), 1.5) * (hmax - hmin); add(gx - w / 2, gx + w / 2, gy - d / 2, gy + d / 2, h, R() < 0.55 ? 'fGlassB' : R() < 0.7 ? 'fGlassD' : 'fGrid', true, true); } };
  cluster(2000, -4950, 200, 450, 34, 70, 240); cluster(2750, -1900, 180, 300, 12, 40, 120); cluster(-2250, 800, 220, 500, 30, 80, 230); cluster(-3150, -2350, 130, 240, 10, 60, 150); cluster(-3150, -5550, 300, 300, 26, 70, 300);
  cluster(-1550, 1900, 60, 900, 8, 30, 80);   // Roosevelt Island
  // the instanced meshes, one per façade kind and cell of the city (v79): rings round the tower cut into sectors (NY_CELLS), each
  // with its own bounds, so each eye draws only the cells in its view. One mesh per façade across the whole horizon (v77) sent
  // every one of the ~1M triangles to the GPU for each eye, behind the viewer too (the headset's logs: 16 fps on 14 Dec 2026).
  // The instances, their matrices and colours are exactly as before (the window shader's seeds come from the positions).
  const geo = nyBoxNoBottom(), d = new THREE.Object3D(), c = new THREE.Color(); NY.city = [];
  for (const k in list) { const L = list[k]; if (!L.length) continue; const m = nyFacMat('nyC_' + k, k);
    nyInstMat(m);
    for (const C of nyCells(L, b => [b[0], b[2]])) { const im = nyInstCell(geo, C, b => [b[0] - b[3] / 2, b[1], b[2] - b[5] / 2, b[0] + b[3] / 2, b[1] + b[4], b[2] + b[5] / 2], m,
        (b, d) => { d.position.set(b[0], b[1], b[2]); d.rotation.set(0, 0, 0); d.scale.set(b[3], b[4], b[5]); return b[6]; });
      im.castShadow = false; im.receiveShadow = false; im.userData.noEnv = true; im.name = 'nyCity:' + k; scene.add(im); NY.city.push(im); STATS.draws++; STATS.tris += C.length * 10; } }
  NY.nBuild = Object.values(list).reduce((t, L) => t + L.length, 0);
  // water towers: a cedar tank with a conical roof on a steel stand (one merged geometry, coloured by vertex)
  // v84: none past 3 km (a few pixels at most) and no floor or round legs: about 40 % fewer triangles (headset budget)
  { const W2 = wt.filter(w => Math.hypot(w[0], w[2]) < 3000); wt.length = 0; wt.push(...W2); }
  if (wt.length) { const parts = [], col = (g, c3) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c3, i * 3); g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); return g; };
    // kept light (about 60 triangles): there are a couple of thousand, and from 280 m up each is a few pixels
    { const g = new THREE.CylinderGeometry(2.1, 2.2, 4.4, 7, 1, true); g.translate(0, 4.6 + 2.2, 0); parts.push(col(g, [0.34, 0.25, 0.18])); }
    { const g = new THREE.ConeGeometry(2.35, 1.5, 7, 1, true); g.translate(0, 4.6 + 4.4 + 0.75, 0); parts.push(col(g, [0.16, 0.15, 0.15])); }
    for (const [lx, lz] of [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]]) { const g = new THREE.CylinderGeometry(0.14, 0.14, 4.6, 3, 1, true); g.translate(lx, 2.3, lz); parts.push(col(g, [0.22, 0.14, 0.1])); }
    const g = mergeGeos(parts), m = stdMat('nyWT', { vertexColors: true, roughness: 0.9, tile: 1, envMapIntensity: 0, cast: false, receive: false }, { noWet: true, key: 'nyplainO' });
    nyInstMat(m);
    for (const C of nyCells(wt, w => [w[0], w[2]])) { const ic = nyInstCell(g, C, w => [w[0] - 3 * w[3], w[1], w[2] - 3 * w[3], w[0] + 3 * w[3], w[1] + 11 * w[3], w[2] + 3 * w[3]], m,
        (w, d) => { d.position.set(w[0], w[1], w[2]); d.rotation.set(0, w[4], 0); d.scale.setScalar(w[3]); return null; });
      ic.castShadow = false; ic.receiveShadow = false; ic.userData.noEnv = true; ic.name = 'nyWT'; scene.add(ic); STATS.draws++; } }
  NY.beacons.push(...beacons);
}
// v79 city cells: [inner radius m, sectors] round the tower, so each eye skips the part of the city outside its view. A cell is
// cheap to draw (nyInstCell: a vertex-array bind and a draw), so they can be fine.
const NY_CELLS = [[0, 3], [700, 6], [2000, 8], [4500, 10]];   // v84: fewer, bigger cells (draw calls; headset budget)
function nyCells(L, xz) {
  const cells = new Map();
  for (const b of L) { const [x, z] = xz(b), r = Math.hypot(x, z); let ri = 0; while (ri < NY_CELLS.length - 1 && r >= NY_CELLS[ri + 1][0]) ri++;
    const ns = NY_CELLS[ri][1], si = Math.min(ns - 1, Math.floor((Math.atan2(x, -z) + PI) / TAU * ns)), key = ri * 100 + si; let C = cells.get(key); if (!C) cells.set(key, C = []); C.push(b); }
  return [...cells.values()];
}
// A cell is a plain Mesh with an InstancedBufferGeometry: the shared box's buffers, the instances' matrices as four vec4
// attributes (iM0..iM3) and their colours (iCol), and the cell's own bounds for culling. Not an InstancedMesh: three r128
// re-binds an InstancedMesh's every attribute on each draw (about 14 WebGL calls), while a geometry's instanced attributes stay
// in its vertex array, so a cell costs a bind and a draw. nyInstMat makes the material read them as three's instanceMatrix and
// instanceColor (USE_INSTANCING defined by hand), so the façade shader and patchStd's code are unchanged.
function nyInstCell(geo, C, box, mat, xf) {
  const g = new THREE.InstancedBufferGeometry(); g.setIndex(geo.index); for (const n in geo.attributes) g.setAttribute(n, geo.attributes[n]);
  const n = C.length, A = [0, 1, 2, 3].map(() => new Float32Array(n * 4)), col = new Float32Array(n * 3).fill(1), d = new THREE.Object3D();
  C.forEach((b, i) => { const c = xf(b, d); d.updateMatrix(); const e = d.matrix.elements; for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) A[k][i * 4 + j] = e[k * 4 + j]; if (c) col.set(c, i * 3); });
  for (let k = 0; k < 4; k++) g.setAttribute('iM' + k, new THREE.InstancedBufferAttribute(A[k], 4)); g.setAttribute('iCol', new THREE.InstancedBufferAttribute(col, 3)); g.instanceCount = n;
  const bb = new THREE.Box3(); for (const b of C) { const e = box(b); bb.expandByPoint(new THREE.Vector3(e[0], e[1], e[2])); bb.expandByPoint(new THREE.Vector3(e[3], e[4], e[5])); }
  g.boundingBox = bb; g.boundingSphere = bb.getBoundingSphere(new THREE.Sphere());
  const m = new THREE.Mesh(g, mat); m.frustumCulled = true; return m;
}
function nyInstMat(m) {
  if (m.userData.inst) return m; m.userData.inst = true; m.defines = Object.assign(m.defines || {}, { USE_INSTANCING: '', USE_INSTANCING_COLOR: '' });
  const ob = m.onBeforeCompile, ok = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh, r) { if (ob) ob.call(this, sh, r);
    sh.vertexShader = 'attribute vec4 iM0;\nattribute vec4 iM1;\nattribute vec4 iM2;\nattribute vec4 iM3;\nattribute vec3 iCol;\n#define instanceMatrix mat4(iM0, iM1, iM2, iM3)\n#define instanceColor iCol\n' + sh.vertexShader;
    sh.fragmentShader = '#ifndef USE_COLOR\n#define USE_COLOR\n#endif\n' + sh.fragmentShader; };
  m.customProgramCacheKey = function () { return (ok ? ok.call(this) : '') + '|nyInst'; };
  m.needsUpdate = true; return m;
}
// Broadway's diagonal (grid metres): Union Square to Herald Square to Times Square to Columbus Circle
function nyBwD(gx, gy) { const seg = (ax, ay, bx, by) => { const px = gx - ax, py = gy - ay, vx = bx - ax, vy = by - ay, t = clamp((px * vx + py * vy) / (vx * vx + vy * vy), 0, 1); return Math.hypot(px - vx * t, py - vy * t); };
  return Math.min(seg(180, -1608, 311, 0), seg(311, 0, 622, 920), seg(622, 920, 896, 2010)); }
// ---------- our own tower: bronze glass down to Sixth Avenue, the core behind the suite, the crown of bronze fins over the roof ----------
function nyTower() {
  const B = new Builder(), Y = NY.GY, ty = NY.TY, H = NY.H, m = nyFacMat('nyTowerF', 'fGlassD', { lit: 0.5, receive: true }), mC = nyFacMat('nyTowerC', 'fGlassD', { lit: 0.0, glass: 0.4 });
  // the shaft under the terrace and the suite, the core block north of the bedroom (its west face seen from the terrace)
  { const g = boxG(23.5, ty - 0.56 - Y, 18.1); g.translate(-18 + 11.75, (Y + ty - 0.56) / 2, -5.5 + 9.05); B.add(g, m, null); }
  { const g = boxG(18, H + 0.4 - Y, 3.4); g.translate(-9, (Y + H + 0.4) / 2, 12.6 + 1.7); B.add(g, m, null); }
  { const g = boxG(1.0, H + 0.4 - 0.0, 9.0); g.translate(-18.5, (H + 0.4) / 2, 4.5); B.add(g, mC, null); }
  // the crown: a ring of bronze fins round the roof's plant, lit warm from below at night
  const fins = MATS.nyBronze; for (let x = -14.5; x <= -4.0; x += 0.75) for (const z of [3.0, 13.0]) { nyBox(x - 0.04, x + 0.04, H + 0.42, H + 3.6, z - 0.3, z + 0.3, fins, B); }
  for (let z = 3.75; z <= 12.25; z += 0.75) for (const x of [-14.5, -4.0]) nyBox(x - 0.3, x + 0.3, H + 0.42, H + 3.6, z - 0.04, z + 0.04, fins, B);
  nyBox(-14.2, -4.3, H + 0.42, H + 3.2, 3.3, 12.7, MATS.nySlab, B);
  B.build(scene, 'nyTower').forEach(o => { o.userData.noEnv = true; });
  // a red beacon on the crown, as every tall tower has
  NY.beacons.push([-9, H + 8, 7.5]);
}
// ---------- Bryant Park and the Library: plane trees round the lawn (instanced crowns), the Library's limestone block ----------
function nyBryant() {
  const R = nyRng(41), pts = []; for (let gx = 128; gx <= 290; gx += 9) for (const gy of [500, 512, 615, 627]) pts.push([gx + (R() - 0.5) * 2, gy + (R() - 0.5) * 2]); for (let gy = 520; gy <= 605; gy += 9) for (const gx of [132, 284]) pts.push([gx, gy]);
  const g = new THREE.IcosahedronGeometry(1, 1), m = stdMat('nyTreeP', { color: 0x6f8a3e, roughness: 0.9, tile: 1, envMapIntensity: 0, cast: false, receive: false, flatShading: true }, { noWet: true, key: 'nytreep' }), im = new THREE.InstancedMesh(g, m, pts.length), d = new THREE.Object3D(), c = new THREE.Color();
  pts.forEach(([gx, gy], i) => { const [x, z] = nyG(gx, gy), s = 4 + R() * 1.6; d.position.set(x, NY.GY + 6 + s * 0.6, z); d.scale.set(s, s * 0.85, s); d.rotation.set(R(), R(), R()); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, c.setRGB(0.75 + R() * 0.4, 0.85 + R() * 0.3, 0.7 + R() * 0.3)); });
  im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false; im.userData.noEnv = true; scene.add(im); STATS.draws++;
  const B = new Builder(), mL = nyFacMat('nyLibF', 'fLime', { lit: 0.12, ts: 0.8 }); { const [x0, z0] = nyG(18, 495), [x1, z1] = nyG(120, 630), gb = boxG(x1 - x0, 28, z1 - z0); gb.translate((x0 + x1) / 2, NY.GY + 14, (z0 + z1) / 2); B.add(gb, mL, null); }
  B.build(scene, 'nyLib').forEach(o => { o.userData.noEnv = true; });
}
