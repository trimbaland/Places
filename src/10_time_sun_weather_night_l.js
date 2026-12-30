// ===================== 10 TIME, SUN, WEATHER, NIGHT LIGHTS =====================
const _fwE = new THREE.Vector3();
const ENV = { sunMode: null, adapt: 1, adaptSnap: 0, hour: 16.0, doy: 25, rate: 0, sunset: null, weather: 'clear', cloud: 0.12, dark: 0, rain: 0, wet: 0, shower: null, flash: 0, flashT: 0,
  sw: { string: true, lanterns: true, barlamps: true, radio: true }, lampF: 0, villageF: 0, nightF: 0, el: 30, az: 250, time: 0 };
function solarPos(doy, hour) {
  const g = TAU / 365 * (doy - 1 + (hour - 12) / 24);
  const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const tst = hour * 60 + eqt + 4 * LON - 60 * TZ, ha = (tst / 4 - 180) * DEG, lat = LAT * DEG;
  const el = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat)) / DEG + 180;
  return { el: el / DEG, az: (az + 360) % 360 };
}
function dirAzEl(az, el) { const rel = (az - SEA_BEARING) * DEG, ce = Math.cos(el * DEG); return new THREE.Vector3(Math.sin(rel) * ce, Math.sin(el * DEG), -Math.cos(rel) * ce); }
// ---------- the bright stars (v67): ~150 real stars to about magnitude 3.4, so the constellations are where they really are for each
// place's latitude, date and hour (the Plough, Cassiopeia, Orion, the Summer Triangle, Scorpius, the Southern Cross...). [RA h, Dec deg, mag, B-V]
const STARS = [[6.752,-16.72,-1.46,0.0],[6.399,-52.70,-0.74,0.15],[14.261,19.18,-0.05,1.23],[14.660,-60.83,-0.27,0.71],[18.616,38.78,0.03,0.0],[5.278,46.00,0.08,0.80],
[5.242,-8.20,0.13,-0.03],[7.655,5.22,0.34,0.42],[1.629,-57.24,0.46,-0.16],[5.919,7.41,0.50,1.85],[14.064,-60.37,0.61,-0.23],[19.846,8.87,0.76,0.22],[12.443,-63.10,0.76,-0.24],
[4.599,16.51,0.86,1.54],[16.490,-26.43,0.96,1.83],[13.420,-11.16,0.97,-0.23],[7.755,28.03,1.14,1.0],[22.961,-29.62,1.16,0.09],[20.690,45.28,1.25,0.09],[12.795,-59.69,1.25,-0.23],
[10.140,11.97,1.35,-0.11],[6.977,-28.97,1.50,-0.21],[7.577,31.89,1.58,0.03],[17.560,-37.10,1.62,-0.22],[12.519,-57.11,1.63,1.59],[5.419,6.35,1.64,-0.22],[5.438,28.61,1.65,-0.13],
[9.220,-69.72,1.67,0.0],[5.604,-1.20,1.69,-0.18],[22.137,-46.96,1.74,-0.13],[5.679,-1.94,1.77,-0.21],[12.900,55.96,1.77,-0.02],[11.062,61.75,1.79,1.07],[3.405,49.86,1.79,0.48],
[7.140,-26.39,1.83,0.68],[17.622,-43.00,1.86,0.40],[18.403,-34.38,1.85,-0.03],[8.375,-59.51,1.86,1.28],[13.792,49.31,1.86,-0.19],[5.992,44.95,1.90,0.08],[16.811,-69.03,1.91,1.44],
[6.628,16.40,1.93,0.0],[20.427,-56.74,1.94,-0.20],[6.378,-17.96,1.98,-0.24],[9.460,-8.66,1.98,1.44],[2.530,89.26,1.98,0.60],[2.120,23.46,2.00,1.15],[0.726,-17.99,2.04,1.02],
[18.921,-26.30,2.05,-0.13],[14.111,-36.37,2.06,1.01],[0.140,29.09,2.06,-0.11],[1.162,35.62,2.06,1.58],[5.796,-9.67,2.07,-0.17],[14.845,74.16,2.08,1.47],[17.582,12.56,2.08,0.15],
[3.136,40.96,2.10,-0.05],[2.065,42.33,2.10,1.37],[11.818,14.57,2.13,0.09],[8.060,-40.00,2.21,-0.27],[15.578,26.71,2.23,-0.02],[13.399,54.93,2.23,0.02],[20.370,40.26,2.23,0.67],
[0.675,56.54,2.24,1.17],[17.943,51.49,2.24,1.52],[5.533,-0.30,2.25,-0.22],[0.153,59.15,2.27,0.34],[16.006,-22.62,2.29,-0.12],[11.031,56.38,2.37,-0.02],[21.736,9.88,2.39,1.52],
[0.438,-42.31,2.40,1.09],[11.897,53.69,2.44,0.0],[23.063,28.08,2.42,1.67],[21.310,62.59,2.45,0.22],[23.079,15.21,2.49,-0.04],[0.945,60.72,2.47,-0.15],[3.038,4.09,2.54,1.64],
[11.235,20.52,2.56,0.12],[5.545,-17.82,2.58,0.21],[12.263,-17.54,2.59,-0.11],[15.283,-9.38,2.61,-0.11],[15.738,6.43,2.63,1.17],[1.911,20.81,2.64,0.13],[10.333,19.84,2.08,1.15],
[12.257,57.03,3.31,0.08],[1.430,60.24,2.68,0.13],[19.512,27.96,3.08,1.13],[13.036,10.96,2.83,0.94],[19.771,10.61,2.72,1.52],[14.750,27.07,2.37,0.97],[13.911,18.40,2.68,0.58],
[0.221,15.18,2.83,-0.23],[19.750,45.13,2.87,-0.03],[20.770,33.97,2.48,1.03],[3.791,24.11,2.87,-0.09],[3.819,24.05,3.62,-0.08],[3.748,24.11,3.70,-0.11],[3.763,24.37,3.87,-0.07],
[16.090,-19.81,2.62,-0.07],[15.981,-26.11,2.89,-0.19],[16.836,-34.29,2.29,1.15],[17.512,-37.30,2.70,-0.22],[17.708,-39.03,2.39,-0.17],[12.252,-58.75,2.79,-0.23],[5.585,9.93,3.39,-0.18],
[1.906,63.67,3.37,-0.15],[15.345,71.83,3.05,0.05],[18.982,32.69,3.25,-0.05],[11.237,15.43,3.33,0.0],[9.764,23.77,2.98,0.81],[19.044,-29.88,2.60,0.08],[18.350,-29.83,2.70,1.38],
[18.466,-25.42,2.81,1.04],[18.761,-26.99,3.17,-0.11],[19.116,-27.67,3.32,1.19],[12.573,-23.40,2.65,-0.05],[12.498,-16.52,2.94,0.32],[12.169,-22.62,3.02,1.33],[4.330,15.63,3.65,0.98],
[4.477,15.87,3.53,1.01],[4.382,17.54,3.76,0.95],[7.402,-29.30,2.45,-0.08],[6.338,-30.06,3.02,-0.17],[7.050,-23.83,3.02,-0.12],[16.619,-28.22,2.82,-0.20],[8.159,-47.34,1.83,-0.15],
[9.133,-43.43,2.21,1.66],[9.285,-59.28,2.25,0.18],[8.745,-54.71,1.96,0.04],[10.716,-49.42,2.69,-0.07],[13.665,-53.47,2.30,-0.22],[14.592,-42.16,2.35,-0.20],[13.926,-47.29,2.55,-0.18],
[12.692,-48.96,2.17,-0.02],[21.526,-5.57,2.90,0.83],[22.096,-0.32,2.95,0.98],[20.794,-9.50,3.77,0.0],[21.784,-16.13,2.87,0.18],[22.711,30.22,2.94,0.86],[22.691,10.83,3.40,0.43],
[0.656,30.86,3.27,1.28],[3.715,47.79,3.01,-0.13],[3.964,40.01,2.89,-0.10],[3.080,53.51,2.93,-0.18],[2.904,52.76,3.76,0.0],[16.399,61.51,2.74,0.91],[17.507,52.30,2.79,0.98],
[19.209,67.66,3.07,1.00],[15.415,58.97,3.29,1.17],[11.523,69.33,3.84,1.60],[17.150,36.81,3.16,0.0],[16.688,31.60,2.81,0.65],[16.715,38.92,3.53,1.44],[17.244,14.39,3.06,1.16],
[16.239,-3.69,2.74,1.58],[16.305,-4.69,3.24,1.02],[17.173,-15.72,2.43,0.06],[18.355,-2.90,3.26,0.94],[20.188,-0.82,3.23,1.52],[19.425,3.11,3.36,0.32],[5.130,-5.09,2.79,0.13],
[4.758,-3.25,3.19,0.10],[6.248,22.51,2.88,1.62],[6.383,22.51,3.06,1.60],[7.335,21.98,3.53,0.34],[6.732,25.13,2.98,0.79],[8.275,9.19,3.53,1.48],[10.123,16.76,3.48,1.03],
[9.879,26.01,3.88,0.89],[2.833,27.26,3.61,-0.10],[1.892,19.29,3.88,-0.10]];
function starTexInit() { if (SHU.uStarTex.value) return; const W = 1200, H = 200, d = new Uint8Array(W * H * 4);
  for (const [ra, de, mag, bv] of STARS) { const a = ra * 15 * DEG, b = de * DEG, v = [Math.cos(b) * Math.cos(a), Math.sin(b), -Math.cos(b) * Math.sin(a)];
    // the same cube cells as the sky shader: face, then 200 x 200 cells; the star's spot in its cell kept 15 % from the cell's edges
    const ax = Math.abs(v[0]), ay = Math.abs(v[1]), az = Math.abs(v[2]); let fu, fid;
    if (ax >= ay && ax >= az) { fu = [v[2] / ax, v[1] / ax]; fid = 1 + (v[0] <= 0 ? 1 : 0); } else if (ay >= az) { fu = [v[0] / ay, v[2] / ay]; fid = 3 + (v[1] <= 0 ? 1 : 0); } else { fu = [v[0] / az, v[1] / az]; fid = 5 + (v[2] <= 0 ? 1 : 0); }
    const gx = fu[0] * 100, gy = fu[1] * 100, ix = Math.floor(gx), iy = Math.floor(gy), tx = (fid - 1) * 200 + ix + 100, ty = iy + 100; if (tx < 0 || tx >= W || ty < 0 || ty >= H) continue;
    const k = (ty * W + tx) * 4, mc = Math.round(clamp((mag + 1.5) * 40 + 1, 1, 255)); if (d[k + 2] && d[k + 2] <= mc) continue;
    d[k] = Math.round(clamp((gx - ix - 0.15) / 0.7, 0, 1) * 255); d[k + 1] = Math.round(clamp((gy - iy - 0.15) / 0.7, 0, 1) * 255); d[k + 2] = mc; d[k + 3] = Math.round(clamp((bv + 0.4) / 2.4, 0, 1) * 255); }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; SHU.uStarTex.value = t;
  // the galactic pole in the celestial frame used by the sky (RA 12h51.4m, Dec +27.13)
  const a = 12.857 * 15 * DEG, b = 27.13 * DEG; SHU.uGalPole.value.set(Math.cos(b) * Math.cos(a), Math.sin(b), -Math.cos(b) * Math.sin(a)); }
// the rotation from the scene's world frame to the celestial frame (RA/Dec, the frame STARS are in) for this place, date and hour
const _celM = new THREE.Matrix3();
function celFrame() { const jd = 2461041.5 + (ENV.doy - 1) + (ENV.hour - TZ) / 24, d = jd - 2451545.0;   // 2461041.5 = 1 Jan 2026
  const lst = (((280.46061837 + 360.98564736629 * d + LON) % 360) + 360) % 360 * DEG, lat = LAT * DEG;
  // a celestial unit vector -> (alt, az) -> the world vector, for the three celestial axes
  const w = (ra, dec) => { const H = lst - ra, sa = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H), alt = Math.asin(clamp(sa, -1, 1));
    const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat)) / DEG + 180; return dirAzEl(az, alt / DEG); };
  const X = w(0, 0), Y = w(0, PI / 2 - 1e-6), Z = w(PI / 2, 0);
  // celestial axes in the shader's layout: x = (RA 0, Dec 0), y = the north pole, z = -(RA 6h); world = M * cel, so cel = M^T * world
  _celM.set(X.x, Y.x, -Z.x, X.y, Y.y, -Z.y, X.z, Y.z, -Z.z); SHU.uCel.value.copy(_celM).transpose(); }
function sunColorRGB(el) { const e = Math.max(el, 0.3), am = 1 / (Math.sin(e * DEG) + 0.50572 * Math.pow(e + 6.07995, -1.6364)); return [Math.exp(-0.085 * am), Math.exp(-0.165 * am), Math.exp(-0.34 * am)]; }
function fmtTime(h) { h = ((h % 24) + 24) % 24; const hh = Math.floor(h), mm = Math.floor((h - hh) * 60); return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); }
const _tdWarm = new THREE.Color(1.0, 0.66, 0.38);
let PLIGHTS = [], HALO_PTS = null, BOAT_HALO = null, RAIN = null;
function haloMaterial(grpUniform) {
  return new THREE.ShaderMaterial({
    uniforms: { uGrp: grpUniform, uScale: HALO_SCALE, uTime: SHU.uTime, uWind: SHU.uWind, uWindStr: SHU.uWindStr },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute float aSize; attribute vec3 aCol; attribute float aGrp; attribute vec2 aWind; attribute float aPhase;\nuniform vec4 uGrp; uniform float uScale; uniform float uTime; uniform vec2 uWind; uniform float uWindStr; varying vec3 vC; varying float vI;\nvoid main(){ vec3 transformed=position;\n' + WIND_CODE.palm + '\n vec4 mv=modelViewMatrix*vec4(transformed,1.0); mv.xyz+=normalize(-mv.xyz)*0.07; gl_Position=projectionMatrix*mv; float on=aGrp<0.5?uGrp.x:(aGrp<1.5?uGrp.y:(aGrp<2.5?uGrp.z:uGrp.w)); vI=on; vC=aCol; gl_PointSize=on>0.001?clamp(aSize*uScale/max(-mv.z,0.05),1.0,480.0):0.0; }',
    fragmentShader: 'varying vec3 vC; varying float vI; void main(){ vec2 d=gl_PointCoord-0.5; float r=length(d)*2.0; if(r>1.0) discard; float a=exp(-r*r*7.0)*0.75+exp(-r*r*45.0)*0.9; gl_FragColor=vec4(vC*a*vI,1.0); }'
  });
}
const HALO_SCALE = { value: 500 }, HALO_GRP = { value: new THREE.Vector4() }, BOAT_GRP = { value: new THREE.Vector4() };
function buildHalos() {
  const n = HALOS.length, p = new Float32Array(n * 3), s = new Float32Array(n), c = new Float32Array(n * 3), gr = new Float32Array(n), w = new Float32Array(n * 2), ph = new Float32Array(n);
  HALOS.forEach((h, i) => { p.set([h.x, h.y, h.z], i * 3); s[i] = h.size; c.set(h.c, i * 3); gr[i] = h.grp; w[i * 2 + 1] = h.wind; ph[i] = h.phase; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(s, 1)); g.setAttribute('aCol', new THREE.BufferAttribute(c, 3)); g.setAttribute('aGrp', new THREE.BufferAttribute(gr, 1)); g.setAttribute('aWind', new THREE.BufferAttribute(w, 2)); g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  HALO_PTS = new THREE.Points(g, haloMaterial(HALO_GRP)); HALO_PTS.frustumCulled = false; HALO_PTS.renderOrder = 5; scene.add(HALO_PTS);
  const m = BOAT_LAMPS.length, bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(m * 3), 3)); bg.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(m).fill(0.9), 1)); bg.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(m * 3).fill(0.9), 3)); bg.setAttribute('aGrp', new THREE.BufferAttribute(new Float32Array(m), 1)); bg.setAttribute('aWind', new THREE.BufferAttribute(new Float32Array(m * 2), 2)); bg.setAttribute('aPhase', new THREE.BufferAttribute(new Float32Array(m), 1));
  BOAT_HALO = new THREE.Points(bg, haloMaterial(BOAT_GRP)); BOAT_HALO.frustumCulled = false; BOAT_HALO.renderOrder = 5; scene.add(BOAT_HALO);
  // v84: an entry can stand for several lamps (its 6th element lists their PL keys): one light at their middle, so a
  // pair of bedside lamps costs one light (the headset budget allows 6 point lights in a place)
  for (const [k, d, grp, mult, pc, merge] of LOC.plights) { const P = merge ? merge.map(q => PL[q]).filter(Boolean) : [PL[k]]; if (!P.length || !P[0]) continue;
    const pos = [0, 1, 2].map(i => P.reduce((a, p) => a + p[i], 0) / P.length); const L = new THREE.PointLight(pc || 0xffb468, 0, d, 2); L.position.set(...pos); scene.add(L); PLIGHTS.push({ L, grp, k, mult: mult || 1 }); }
  const N = 3600, rp = new Float32Array(N * 6), re = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { const x = rnd(-16, 16), y = rnd(0, 22), z = rnd(-16, 16); rp.set([x, y, z, x, y, z], i * 6); re[i * 2] = 0; re[i * 2 + 1] = 1; }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3)); rg.setAttribute('aEnd', new THREE.BufferAttribute(re, 1));
  RAIN = new THREE.LineSegments(rg, new THREE.ShaderMaterial({ uniforms: { uTime: SHU.uTime, uCam: { value: new THREE.Vector3() }, uRain: SHU.uRain, uAmbCol: SHU.uAmbCol, uFlash: SHU.uFlash, uFloor: { value: LOC.rainCover()[4] }, uCovBox: { value: new THREE.Vector4(...LOC.rainCover().slice(0, 4)) } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute float aEnd; uniform float uTime; uniform vec3 uCam; uniform float uFloor; uniform vec4 uCovBox; varying float vA; varying float vCov;\nvoid main(){ vec3 p=position; p.xz=mod(p.xz-uCam.xz+16.0,32.0)-16.0+uCam.xz; p.y=mod(p.y-uTime*9.0,22.0)-6.0+uCam.y; p.x-=aEnd*0.07; p.y-=aEnd*0.75; vCov=(p.x>uCovBox.x&&p.x<uCovBox.z&&p.z>uCovBox.y&&p.z<uCovBox.w&&p.y<uFloor)?1.0:0.0; vA=1.0-aEnd*0.6; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0); }',
    fragmentShader: 'uniform float uRain; uniform vec3 uAmbCol; uniform float uFlash; varying float vA; varying float vCov; void main(){ if(vCov>0.5) discard; gl_FragColor=vec4((uAmbCol*2.4+vec3(0.12)+uFlash*0.8),0.58*uRain*vA); }' }));
  RAIN.frustumCulled = false; RAIN.visible = false; RAIN.renderOrder = 6; scene.add(RAIN);
}
function setWeather(w) {
  ENV.weather = w; if (w === 'shower') ENV.shower = { t: 0 }; else ENV.shower = null;
  uiWeather();
}
function sunsetHour(doy) { let a = 12.5, b = 22.5; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (solarPos(doy, m).el > -0.833) a = m; else b = m; } return (a + b) / 2; }
let SUNSET_H = 18.8;
function startSunset() { const dr = LOC.duskRange; ENV.sunset = { t: 0, dur: 180, h0: dr ? dr[0] : SUNSET_H - 0.65, h1: dr ? dr[1] : SUNSET_H + 0.45 }; ENV.rate = 0; uiTime(); }
let WL_SORT_T = 0, WL_ACTIVE = [];
function envUpdate(dt) {
  ENV.time += dt; SHU.uTime.value = ENV.time;
  if (ENV.sunset) { ENV.sunset.t += dt; const k = Math.min(1, ENV.sunset.t / ENV.sunset.dur); ENV.hour = lerp(ENV.sunset.h0, ENV.sunset.h1, k); if (k >= 1) ENV.sunset = null; uiTime(true); }
  else if (ENV.rate) { ENV.hour = (ENV.hour + ENV.rate * dt + 24) % 24; uiTime(true); }
  const sp = solarPos(ENV.doy, ENV.hour); ENV.el = sp.el; ENV.az = sp.az; const el = sp.el;
  const sd = dirAzEl(sp.az, sp.el); SHU.uSunDir.value.copy(sd);
  // weather
  let tc = ENV.weather === 'partly' ? 0.45 : (ENV.sunMode ? 0.38 : 0.12), td = 0, tr = 0;
  if (ENV.weather === 'rain') { tc = 0.95; td = 0.8; tr = 1; }
  if (ENV.weather === 'snow') { tc = 0.98; td = 0.6; }
  if (ENV.shower) {
    const t = (ENV.shower.t += dt);
    if (t < 15) { tc = 0.92; td = 0.85 * t / 15; } else if (t < 68) { tc = 0.95; td = 0.88; tr = Math.min(1, (t - 15) / 5); if (Math.random() < dt / 7 && t < 62) lightning(); }
    else if (t < 88) { tc = 0.45; td = 0; tr = 0; } else { ENV.shower = null; ENV.weather = 'partly'; uiWeather(); }
  }
  const k = Math.min(1, dt * 0.35); ENV.cloud += (tc - ENV.cloud) * k; ENV.dark += (td - ENV.dark) * k; ENV.rain += (tr - ENV.rain) * Math.min(1, dt * 0.6); ENV.snow = (ENV.snow || 0) + ((ENV.weather === 'snow' ? 1 : 0) - (ENV.snow || 0)) * Math.min(1, dt * 0.4);
  if (ENV.rain > 0.3) ENV.wet = Math.min(1, ENV.wet + dt / 18); else ENV.wet = Math.max(0, ENV.wet - dt / 90);
  ENV.flash *= Math.exp(-dt * 10); if (ENV.flashT > 0) { ENV.flashT -= dt; if (ENV.flashT <= 0) ENV.flash = 0.9; }
  SHU.uCloud.value = ENV.cloud; SHU.uCloudDark.value = ENV.dark; SHU.uRain.value = ENV.rain; SHU.uWet.value = ENV.wet; SHU.uFlash.value = ENV.flash;
  SHU.uWindStr.value = 1 + ENV.dark * 1.2;
  SHU.uCloudOff.value.x += dt * 0.004 * SHU.uWindStr.value; SHU.uCloudOff.value.y += dt * 0.002;
  // sky factors
  const dayF = sstep(-10, 8, el), setF = sstep(28, 6, el) * sstep(-13, -3, el), nightF = sstep(-4, -14, el);
  SHU.uDayF.value = dayF; SHU.uSetF.value = setF; SHU.uNightF.value = nightF; ENV.nightF = nightF;
  const sc = sunColorRGB(el), si = 3.0 * sstep(-3, 4, el) * (1 - 0.75 * ENV.dark) + 0.35 * sstep(-12, -2, el) * (1 - sstep(-2, 4, el));
  SHU.uSunCol.value.setRGB(sc[0] * si, sc[1] * si, sc[2] * si);
  { const ec = el + 5, cs = sunColorRGB(ec), ci = 2.6 * sstep(-3, 4, ec) * (1 - 0.75 * ENV.dark); SHU.uCloudSun.value.setRGB(cs[0] * ci, cs[1] * ci * 0.92, cs[2] * ci); SHU.uPlanet.value.copy(dirAzEl(SEA_BEARING + 14, 21)); }
  const h = ENV.hour < 12 ? ENV.hour + 24 : ENV.hour, mk = clamp((h - 18.5) / 11, 0, 1);
  const md = dirAzEl(SEA_BEARING + 28 - (h - 18.5) * 7, 14 + 34 * Math.sin(PI * mk)); SHU.uMoonDir.value.copy(md);
  starTexInit(); celFrame(); if (LOC.starK !== undefined) SHU.uStarK.value = LOC.starK; else SHU.uStarK.value = 1.8;
  // lights
  if (el > -2.5) { sunLight.position.copy(sd).multiplyScalar(80); sunLight.color.setRGB(sc[0], sc[1], sc[2]); sunLight.intensity = 2.3 * sstep(-2.5, 5, el) * (1 - 0.78 * ENV.dark) * (LOC.sunDim ? LOC.sunDim(ENV.time) : 1); }
  else { sunLight.position.copy(md).multiplyScalar(80); sunLight.color.setRGB(0.55, 0.65, 0.92); sunLight.intensity = 0.13 * nightF * (1 - 0.8 * ENV.dark); }
  const sky = [lerp(0.035, 0.42, dayF), lerp(0.05, 0.58, dayF), lerp(0.11, 0.86, dayF)];
  hemi.color.setRGB(lerp(sky[0], 0.75, setF * 0.5), lerp(sky[1], 0.5, setF * 0.4), lerp(sky[2], 0.55, setF * 0.3));
  hemi.groundColor.setRGB(0.55 * (0.25 + 0.75 * dayF), 0.45 * (0.25 + 0.75 * dayF), 0.32 * (0.25 + 0.75 * dayF));
  hemi.intensity = (0.05 + 0.48 * dayF) * (1 - 0.3 * ENV.dark) + ENV.flash * 1.5; hemi.position.set(0, 1, 0);   // a place may lean it (Lyngen's twilight) in envPost
  SHU.uAmbCol.value.copy(hemi.color).multiplyScalar(hemi.intensity * 0.9);
  SHU.uBounce.value.setRGB(sc[0] * si, sc[1] * si * 0.85, sc[2] * si * 0.65).multiplyScalar(Math.max(sd.y, 0) * 0.13 * (1 - 0.6 * ENV.dark));
  camera.getWorldDirection(_fwE); const glare = sstep(0.72, 0.97, _fwE.dot(sd)) * sstep(-3, 2, el) * (1 - sstep(8, 24, el)) * (1 - ENV.dark);
  ENV.adapt += (1 - 0.4 * glare - ENV.adapt) * (ENV.adaptSnap > 0 ? 1 : Math.min(1, dt * 1.2)); if (ENV.adaptSnap > 0) ENV.adaptSnap--;
  renderer.toneMappingExposure = (lerp(1.25, 0.6, sstep(-10, 12, el)) + setF * 0.08 + ENV.dark * 0.15) * ENV.adapt * (LOC.exposure || 1);
  // v67 turn-down for the places whose lights the engine runs (LOC.turnDown: true or kitTD options): after dark the ceiling lights dim
  // to a glow, the lamps and wall lights go low and warm, the exposure eases. Places with their own envPost do their own (see kitTD)
  let tdn = 0; if (LOC.turnDown) { if (!LOC._td) { LOC._td = kitTD(LOC.id, typeof LOC.turnDown === 'object' ? LOC.turnDown : {}); LOC._td.ui(); } tdn = LOC._td.update(el, dt, ENV.adaptSnap > 0); } ENV.tdn = tdn;
  const hp = skyBaseJS(-sd.z, sd.x), hs = skyBaseJS(sd.x, sd.z);
  SHU.uHazeCol.value.setRGB(hp[0], hp[1], hp[2]); SHU.uHazeSun.value.setRGB(hs[0], hs[1], hs[2]); SHU.uHazeSunAmt.value = 1;
  SHU.uHazeDen.value = 0.0009 * (1 + ENV.dark * 2.5 + ENV.rain * 2);
  // night lights
  if (SHU.uGradeN) SHU.uGradeN.value = 1 - clamp((el + 6) / 10, 0, 1);
  const lo = LOC.lightsEl || 0, strF = UNF.mains * sstep(4 + lo, 1 + lo, el) * (1 - 0.78 * tdn), lampF = UNF.mains * sstep(2.5 + lo, -0.5 + lo, el) * (1 - 0.22 * tdn), barF = UNF.mains * (LOC.barAlways ? 1 : sstep(1 + lo, -2 + lo, el)) * (1 - 0.45 * tdn), villageF = UNF.mains * sstep(lo, -6 + lo, el), boatF = sstep(-1, -5, el); ENV.lampF = lampF; ENV.villageF = villageF;
  const S = ENV.sw;
  SHU.uLightOn.value.set((S.string ? 1 : 0) * strF * 0.85, (S.lanterns ? 1 : 0) * lampF * 0.85, villageF * 0.75, (S.barlamps ? 1 : 0) * barF * 0.9);
  const fl = 0.85 + 0.15 * Math.sin(ENV.time * 13.1) * Math.sin(ENV.time * 7.7 + 1);
  MATS.bulbStr.emissiveIntensity = (S.string ? 1 : 0) * strF * 3.2;
  MATS.flame.emissiveIntensity = (S.lanterns ? 1 : 0) * lampF * 3.6 * fl;
  MATS.lampShade.emissiveIntensity = (S.barlamps ? 1 : 0) * barF * 1.3; MATS.bulbBar.emissiveIntensity = (S.barlamps ? 1 : 0) * barF * 5;
  MATS.window.emissiveIntensity = villageF * 1.6; MATS.boatLamp.emissiveIntensity = boatF * 5; MATS.dial.emissiveIntensity = S.radio ? 1.6 : 0;
  HALO_GRP.value.set(SHU.uLightOn.value.x * 1.2, SHU.uLightOn.value.y * 1.3 * fl, villageF, SHU.uLightOn.value.w * 1.1); BOAT_GRP.value.setScalar(boatF);
  for (const P of PLIGHTS) { const on = P.grp === 0 ? (S.string ? strF : 0) : P.grp === 1 ? (S.lanterns ? lampF * fl : 0) : P.grp === 3 ? (S.barlamps ? barF : 0) : villageF; P.L.intensity = on * P.mult; if (LOC._td) { if (!P.c0) P.c0 = P.L.color.clone(); P.L.color.copy(P.c0).lerp(_tdWarm, tdn * 0.6); } }   // never .visible: a change in the number of lights recompiles every lit shader (v42)
  if (BOAT_HALO) { const a = BOAT_HALO.geometry.attributes.position; BOAT_LAMPS.forEach((b, i) => { b.w.copy(b.local); b.boat.inner.localToWorld(b.w); a.setXYZ(i, b.w.x, b.w.y, b.w.z); }); a.needsUpdate = true; }
  // water light reflections
  WL_SORT_T -= dt;
  if (WL_SORT_T <= 0) { WL_SORT_T = 0.5; const cp = camera.position; WL_ACTIVE = WLIGHTS.slice().sort((a, b) => Math.hypot(a.x - cp.x, a.z - cp.z) - Math.hypot(b.x - cp.x, b.z - cp.z)).slice(0, 12); }
  if (WATER.uni) {
    let n = 0; const LP = WATER.uni.uLP.value, LC = WATER.uni.uLC.value, gOn = [SHU.uLightOn.value.x, SHU.uLightOn.value.y, villageF, SHU.uLightOn.value.w];
    for (const w of WL_ACTIVE) { const on = gOn[w.grp]; if (on < 0.01 || n >= 16) continue; LP[n].set(w.x, w.y, w.z, w.grp === 2 ? 180 : 320); LC[n].set(1.0, 0.62, 0.3).multiplyScalar(w.i * on * 1.2); n++; }
    for (const b of BOAT_LAMPS) { if (boatF < 0.01 || n >= 16) continue; LP[n].set(b.w.x, b.w.y, b.w.z, 260); LC[n].set(1.0, 0.8, 0.55).multiplyScalar(0.9 * boatF); n++; }
    WATER.uni.uNL.value = n;
  }
  if (RAIN) { RAIN.visible = ENV.rain > 0.02 && !VR.active; RAIN.material.uniforms.uCam.value.copy(camera.position); }
  SHU.uGrOn.value = 0; SHU.uArtK.value = 0; SHU.uArtLb.value = 0; SHU.uSunR.value = 0.0058; SHU.uSunGl.value = 0; SHU.uArtTi.value = 0; SHU.uArtKn.value = 0.35;
  roomsTick(el);
  if (LOC.envPost) LOC.envPost(el, sd, dt); unfoldLight(dt);
  finishLook(el);
  artTick();   // the shared pictures (18_shared_art.js)
  { const tv = window.__tone || 2; if (tv > 1) SHU.uGrOn.value = SHU.uGrOn.value > 0.5 ? tv : -tv; }
  if (tdn > 0) renderer.toneMappingExposure *= lerp(1, 0.86, tdn);   // after envPost, which may set the exposure itself
  nyeLight();   // v95: the fireworks' flashes (18_newyear.js)
  updateEnvMap(false);
}
function lightning() { ENV.flash = 1.2; ENV.flashT = 0.12 + Math.random() * 0.1; soundThunder(1.5 + Math.random() * 5, 0.6 + Math.random() * 0.4); }

