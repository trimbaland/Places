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
function sunColorRGB(el) { const e = Math.max(el, 0.3), am = 1 / (Math.sin(e * DEG) + 0.50572 * Math.pow(e + 6.07995, -1.6364)); return [Math.exp(-0.085 * am), Math.exp(-0.165 * am), Math.exp(-0.34 * am)]; }
function fmtTime(h) { h = ((h % 24) + 24) % 24; const hh = Math.floor(h), mm = Math.floor((h - hh) * 60); return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); }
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
  for (const [k, d, grp, mult, pc] of LOC.plights) { if (!PL[k]) continue; const L = new THREE.PointLight(pc || 0xffb468, 0, d, 2); L.position.set(...PL[k]); scene.add(L); PLIGHTS.push({ L, grp, k, mult: mult || 1 }); }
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
  const hp = skyBaseJS(-sd.z, sd.x), hs = skyBaseJS(sd.x, sd.z);
  SHU.uHazeCol.value.setRGB(hp[0], hp[1], hp[2]); SHU.uHazeSun.value.setRGB(hs[0], hs[1], hs[2]); SHU.uHazeSunAmt.value = 1;
  SHU.uHazeDen.value = 0.0009 * (1 + ENV.dark * 2.5 + ENV.rain * 2);
  // night lights
  if (SHU.uGradeN) SHU.uGradeN.value = 1 - clamp((el + 6) / 10, 0, 1);
  const lo = LOC.lightsEl || 0, strF = sstep(4 + lo, 1 + lo, el), lampF = sstep(2.5 + lo, -0.5 + lo, el), barF = LOC.barAlways ? 1 : sstep(1 + lo, -2 + lo, el), villageF = sstep(lo, -6 + lo, el), boatF = sstep(-1, -5, el); ENV.lampF = lampF; ENV.villageF = villageF;
  const S = ENV.sw;
  SHU.uLightOn.value.set((S.string ? 1 : 0) * strF * 0.85, (S.lanterns ? 1 : 0) * lampF * 0.85, villageF * 0.75, (S.barlamps ? 1 : 0) * barF * 0.9);
  const fl = 0.85 + 0.15 * Math.sin(ENV.time * 13.1) * Math.sin(ENV.time * 7.7 + 1);
  MATS.bulbStr.emissiveIntensity = (S.string ? 1 : 0) * strF * 3.2;
  MATS.flame.emissiveIntensity = (S.lanterns ? 1 : 0) * lampF * 3.6 * fl;
  MATS.lampShade.emissiveIntensity = (S.barlamps ? 1 : 0) * barF * 1.3; MATS.bulbBar.emissiveIntensity = (S.barlamps ? 1 : 0) * barF * 5;
  MATS.window.emissiveIntensity = villageF * 1.6; MATS.boatLamp.emissiveIntensity = boatF * 5; MATS.dial.emissiveIntensity = S.radio ? 1.6 : 0;
  HALO_GRP.value.set(SHU.uLightOn.value.x * 1.2, SHU.uLightOn.value.y * 1.3 * fl, villageF, SHU.uLightOn.value.w * 1.1); BOAT_GRP.value.setScalar(boatF);
  for (const P of PLIGHTS) { const on = P.grp === 0 ? (S.string ? strF : 0) : P.grp === 1 ? (S.lanterns ? lampF * fl : 0) : P.grp === 3 ? (S.barlamps ? barF : 0) : villageF; P.L.intensity = on * P.mult; }   // never .visible: a change in the number of lights recompiles every lit shader (v42)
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
  if (LOC.envPost) LOC.envPost(el, sd, dt);
  updateEnvMap(false);
}
function lightning() { ENV.flash = 1.2; ENV.flashT = 0.12 + Math.random() * 0.1; soundThunder(1.5 + Math.random() * 5, 0.6 + Math.random() * 0.4); }

