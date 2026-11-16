// ===================== 49 COUNTRY HOUSE: THE FIRE, STEAM, CLOCKS, LIGHT THROUGH THE DAY, SOUND, MUSIC AND THE PLACE DEFINITION =====================
const DR_FLAME_FS = `uniform float uT; uniform float uSeed; uniform float uI; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * n(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return s; }
void main(){ vec2 uv = vUv; float t = uT + uSeed * 7.0;
  float q = fb(vec2(uv.x * 2.6 + uSeed * 3.1, uv.y * 2.0 - t * 1.9));
  float r = fb(vec2(uv.x * 5.5 - uSeed * 1.7, uv.y * 4.2 - t * 3.3));
  float x = (uv.x - 0.5) * 2.0 + (q - 0.5) * 1.1 * uv.y + (r - 0.5) * 0.3, y = uv.y;
  float w = mix(0.9, 0.05, pow(y, 0.85));
  float body = 1.0 - smoothstep(w * 0.45, w, abs(x));
  float top = 1.0 - smoothstep(0.3, 0.98, y + (r - 0.5) * 0.6 + (q - 0.5) * 0.35);
  float f = body * top * smoothstep(0.0, 0.1, y) * smoothstep(0.2, 0.6, q + 0.62 - y * 0.55);
  float I = clamp(f * 1.7, 0.0, 1.0);
  vec3 c = mix(vec3(0.5, 0.05, 0.0), vec3(1.0, 0.32, 0.03), smoothstep(0.04, 0.4, I));
  c = mix(c, vec3(1.0, 0.62, 0.16), smoothstep(0.4, 0.8, I)); c = mix(c, vec3(1.0, 0.86, 0.55), smoothstep(0.85, 1.0, I) * (1.0 - y));
  gl_FragColor = vec4(c * I * uI * 0.85, 1.0); }`;
const DR_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
function drFireInit() {
  DR.flameU = { value: 1 }; const [fx, fy, fz] = DR.fireAt;
  for (const [dx, dz, w, h, sd] of [[-0.22, -0.06, 0.3, 0.55, 0.1], [-0.05, -0.02, 0.36, 0.74, 0.37], [0.14, -0.05, 0.32, 0.62, 0.71], [0.28, 0.0, 0.22, 0.42, 0.93], [0.02, 0.09, 0.42, 0.36, 0.55], [-0.15, 0.1, 0.22, 0.3, 0.2], [0.1, -0.12, 0.26, 0.7, 0.82]]) {
    const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0);
    const m = new THREE.ShaderMaterial({ uniforms: { uT: SHU.uTime, uSeed: { value: sd }, uI: DR.flameU }, vertexShader: DR_VS, fragmentShader: DR_FLAME_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const ms = new THREE.Mesh(g, m); ms.position.set(fx + dx, fy + 0.08, fz + dz); ms.renderOrder = 6; scene.add(ms); DR.flames.push(ms); }
  const L = new THREE.PointLight(0xff8a3c, 1.5, 6.8, 2); L.position.set(fx, 0.55, -3.05); scene.add(L); DR.fireL = L;
  // sparks that rise from the embers and vanish up the chimney
  const N = 40, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(N), 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uScale: HALO_SCALE }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute float aA; uniform float uScale; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(0.011 * uScale / max(-mv.z, 0.1), 1.0, 8.0) * step(0.001, aA); vA = aA; }',
    fragmentShader: 'varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; gl_FragColor = vec4(vec3(1.0, 0.55, 0.15) * vA * (1.0 - r) * 1.6, 1.0); }' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 7; scene.add(pts); DR.sparks = { pts, P: [] }; for (let i = 0; i < N; i++) DR.sparks.P.push({ life: 0, max: 1 });
}
function drSpark(n) { if (!DR.sparks) return; const [fx, fy, fz] = DR.fireAt; for (const s of DR.sparks.P) { if (n <= 0) break; if (s.life > 0) continue; s.x = fx + rnd(-0.25, 0.25); s.y = fy + rnd(0.1, 0.25); s.z = fz + rnd(-0.1, 0.1); s.vx = rnd(-0.08, 0.08); s.vy = rnd(0.5, 1.2); s.vz = rnd(-0.06, 0.02); s.life = s.max = rnd(0.6, 1.4); n--; } }
function drSparksUpdate(dt) { const S = DR.sparks; if (!S) return; const p = S.pts.geometry.attributes.position, a = S.pts.geometry.attributes.aA;
  S.P.forEach((s, i) => { if (s.life > 0) { s.life -= dt; s.vy += 0.3 * dt; s.vx += Math.sin(ENV.time * 9 + i) * 0.4 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; if (s.y > DR.oT - 0.05) s.z = Math.min(s.z, -3.6); if (s.y > DR.oT + 0.3) s.life = 0;
    p.setXYZ(i, s.x, s.y, s.z); a.setX(i, Math.max(0, s.life / s.max) * (0.6 + 0.4 * Math.sin(ENV.time * 40 + i))); } else a.setX(i, 0); }); p.needsUpdate = true; a.needsUpdate = true; }
function drSteamInit() {
  if (!DR.steamAt) return; const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: SHU.uTime, uL: { value: new THREE.Color(1, 0.92, 0.82) } }, vertexShader: DR_VS,
    fragmentShader: 'uniform float uT; uniform vec3 uL; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }\nvoid main(){ float y = vUv.y; float x = vUv.x - 0.5 + 0.16 * sin(y * 5.0 + uT * 1.1) * y + 0.06 * sin(y * 12.0 - uT * 2.3) * y; float w = 0.035 + 0.17 * y; float tx = n(vec2(vUv.x * 5.0, y * 4.0 - uT * 0.8)) * 0.6 + n(vec2(vUv.x * 11.0, y * 9.0 - uT * 1.6)) * 0.4; float a = exp(-x * x / (w * w)) * smoothstep(0.0, 0.08, y) * (1.0 - smoothstep(0.35, 1.0, y)) * smoothstep(0.35, 0.8, tx); gl_FragColor = vec4(uL, a * 0.4); }' });
  DR.steamMat = sm; const [sx, sy, sz] = DR.steamAt; for (let k = 0; k < 2; k++) { const g = new THREE.PlaneGeometry(0.12, 0.28); g.translate(0, 0.14, 0); const m = new THREE.Mesh(g, sm); m.position.set(sx + k * 0.006, sy, sz - k * 0.004); m.renderOrder = 5; scene.add(m); DR.steamM.push(m); }
}
function drPendulumInit() { if (!DR.pendAt) return; const [x, y, z] = DR.pendAt, g = new THREE.Group(); g.position.set(x, y, z);
  const rod = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.6, 0.004), MATS.drBrass); rod.position.y = -0.3; g.add(rod); const bg = new THREE.CylinderGeometry(0.06, 0.06, 0.012, 24); bg.rotateX(PI / 2); const bob = new THREE.Mesh(bg, MATS.drBrass); bob.position.y = -0.6; g.add(bob); scene.add(g); DR.pend = g; }
// a soft winter overcast over the garden (fades away if the weather turns clear)
function drSkyInit() {
  const U = { uHor: { value: new THREE.Color(0.6, 0.62, 0.68) }, uZen: { value: new THREE.Color(0.5, 0.55, 0.65) }, uA: { value: 1 }, uTime: SHU.uTime };
  for (const k of ['uGrOn', 'uGrLift', 'uGrGain', 'uGrGam', 'uGrSat', 'uGrCon', 'uGradeN']) if (SHU[k]) U[k] = SHU[k];
  const m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uHor; uniform vec3 uZen; uniform float uA; uniform float uTime; varying vec3 vD;\n' + GLSL_NOISE + 'void main(){ vec3 v = normalize(vD); float e = max(v.y, 0.0); vec3 c = mix(uHor, uZen, smoothstep(0.0, 0.5, e)); vec2 q = v.xz / (v.y + 0.12) * 1.6 + vec2(uTime * 0.004, 0.0); float n = fbm5(q); c *= 0.9 + 0.2 * n; c = mix(uHor, c, smoothstep(-0.02, 0.06, v.y)); gl_FragColor = vec4(c, uA);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' });
  const s = new THREE.Mesh(new THREE.SphereGeometry(2400, 32, 16), m); s.renderOrder = -9; s.frustumCulled = false; scene.add(s); DR.sky = s; DR.skyU = U;
}
function drAfterMerge() {
  DR.xg = new THREE.Group(); DR.cg = new THREE.Group(); XB.build(DR.xg, 'xmas'); CB.build(DR.cg, 'classic'); scene.add(DR.xg); scene.add(DR.cg);
  drFireInit(); drSteamInit(); drSnowInit(); drPendulumInit(); drSkyInit(); if (DR.record) scene.add(DR.record);
  DR.treeL = new THREE.PointLight(0xffc480, 0, 3.0, 2); DR.treeL.position.set(DR.tree[0] + 0.45, 1.2, DR.tree[1] + 0.45); scene.add(DR.treeL);
  DR.dayL = new THREE.PointLight(0xc8d8f0, 0, 10, 2); DR.dayL.position.set(-2.6, 2.5, 0.75); scene.add(DR.dayL);
  drSetXmas(drXmasDefault(), true); drUI(); drMirrorInit();
}
// the antique mirror reflects a small cube view taken from its own face, refreshed now and then
function drMirrorInit() {
  const mesh = scene.getObjectByName('static:drMirror'); if (!mesh) return; const rt = new THREE.WebGLCubeRenderTarget(384, { format: THREE.RGBAFormat, generateMipmaps: false, minFilter: THREE.LinearFilter, encoding: THREE.sRGBEncoding });
  const cam = new THREE.CubeCamera(0.15, 60, rt); cam.position.set(4.42, 2.0, -1.3); scene.add(cam); DR.mir = { mesh, rt, cam, t: -99 };
  const m = mesh.material; m.envMap = rt.texture; m.envMapIntensity = 0.92; m.roughness = 0.0; m.needsUpdate = true;
}
function drMirrorUpdate(force) { const M = DR.mir; if (!M || !renderer) return; if (!force && ENV.time - M.t < (SCENV.QA ? 0 : 12)) return; M.t = ENV.time;
  M.mesh.visible = false; const hid = []; for (const o of [DR.snow, DR.sparks && DR.sparks.pts]) if (o && o.visible) { o.visible = false; hid.push(o); }
  try { M.cam.update(renderer, scene); } finally { M.mesh.visible = true; hid.forEach(o => o.visible = true); } }
// ---------- Christmas on and off ----------
function drXmasDefault() { if (/xmas/.test(location.hash)) return true; if (/classic/.test(location.hash)) return false; try { const v = localStorage.getItem('dr-xmas'); if (v !== null) return v === '1'; } catch (e) { } const d = new Date(), m = d.getMonth(); return m === 11 || (m === 0 && d.getDate() <= 6); }
function drSetXmas(on, quiet) {
  DR.xmas = !!on; if (DR.xg) DR.xg.visible = DR.xmas; if (DR.cg) DR.cg.visible = !DR.xmas;
  const s = SPOTS.find(q => q.id === 'dr-corner'); if (s) Object.assign(s, drCornerSpot());
  SCENV.key = ''; SCENV.last = 0; if (!quiet) { try { localStorage.setItem('dr-xmas', DR.xmas ? '1' : '0'); } catch (e) { } toast(DR.xmas ? 'Decorated for Christmas' : 'The decorations are put away'); }
  drUIChips(); if (DR.music) { drMusicStop(); if (SND.on) drMusicStart(); }
}
function drUI() {
  document.querySelectorAll('[data-w="snow"]').forEach(b => { b.style.display = 'inline-block'; b.textContent = 'Snow'; });
  document.querySelectorAll('[data-w="rain"],[data-w="shower"]').forEach(b => { b.style.display = 'none'; });
  const sh = document.getElementById('sheetTime'); if (sh && !document.getElementById('drDeco')) { const h = document.createElement('h3'); h.textContent = 'Decorations'; const d = document.createElement('div'); d.className = 'chips'; d.id = 'drDeco';
    d.innerHTML = '<button data-deco="0">Classic</button><button data-deco="1">Christmas</button>'; sh.appendChild(h); sh.appendChild(d); d.querySelectorAll('[data-deco]').forEach(b => { b.onclick = () => drSetXmas(b.dataset.deco === '1'); }); }
  drUIChips();
}
function drUIChips() { document.querySelectorAll('[data-deco]').forEach(b => b.classList.toggle('on', (b.dataset.deco === '1') === DR.xmas)); }
function drAction(act) {
  if (act === 'xmas') { drSetXmas(!DR.xmas); return true; }
  if (act === 'gramo') { DR.music = !DR.music; if (DR.music && SND.on) drMusicStart(); else drMusicStop(); toast(DR.music ? (SND.on ? 'The gramophone is playing' : 'Gramophone on. Turn sound on to hear it.') : 'Gramophone off'); return true; }
  if (act === 'fire') { DR.flare = Math.min(1.4, (DR.flare || 0) + 0.8); drSpark(8); if (SND.on && DRS.roar) drPop(SND.ctx.currentTime + 0.02); toast('You give the fire a poke'); return true; }
  if (act === 'window') { setWeather(ENV.weather === 'snow' ? 'partly' : 'snow'); toast(ENV.weather === 'snow' ? 'Snow falling' : 'The snow has stopped'); return true; }
  return false;
}
// ---------- viewpoints ----------
function drCornerSpot() { return DR.xmas ? { name: 'The Christmas tree', cap: 'The tree in the corner, hung with red and gold glass, ribbons and warm little lights, with presents beneath it.', p: [-2.15, -1.4], look: [-3.68, 1.12, -2.68] }
  : { name: 'The writing desk', cap: 'A mahogany writing desk with a leather top, a brass lamp, the inkstand and a few letters, under the portrait of a Georgian lady.', p: [-2.2, 1.75], look: [-2.2, 1.05, 3.4] }; }
function drSeatPose(c, look) { const ry = Math.atan2(DR.fx - c[0], -3.0 - c[1]); return { p: [c[0] - Math.sin(ry) * 0.1, c[1] - Math.cos(ry) * 0.1], y: 1.13, look, walk: [c[0] + Math.sin(ry) * 0.78, c[1] + Math.cos(ry) * 0.78] }; }
function drSpots() { return [
  Object.assign({ id: 'dr-chair', name: 'The fireside armchair', cap: 'The olive velvet wing chair, with tea, shortbread and a novel at your elbow and the fire in front of you.', seat: true }, drSeatPose(DR.chair, [0.62, 0.8, -3.2])),
  { id: 'dr-fire', name: 'The fireplace', cap: 'Oak logs on a deep bed of embers, the carved marble chimneypiece, the mantel clock and the fire irons.', p: [DR.fx - 0.1, -2.05], look: [DR.fx, 0.85, -3.5] },
  { id: 'dr-window', name: 'The winter window', cap: 'Snow falling over the terrace, the clipped yews and the park beyond. Turn round to see the warm room behind you.', p: [-3.85, -0.35], look: [-30, 0.9, -4] },
  Object.assign({ id: 'dr-corner' }, drCornerSpot())]; }
// ---------- light through the day ----------
const DR_LOOK = [
  { el: 12, ex: 1.0, gain: [1.02, 1.0, 0.97], lift: [0.008, 0.006, 0.006], gam: [1, 1, 1], sat: 1.05, con: 1.03 },
  { el: 2, ex: 1.0, gain: [1.03, 1.0, 0.96], lift: [0.01, 0.007, 0.006], gam: [1, 1, 1], sat: 1.06, con: 1.04 },
  { el: -5, ex: 1.0, gain: [1.03, 1.0, 0.97], lift: [0.008, 0.007, 0.012], gam: [1, 1, 1], sat: 1.07, con: 1.05 },
  { el: -12, ex: 1.0, gain: [1.04, 1.0, 0.96], lift: [0.005, 0.005, 0.012], gam: [1, 1, 1], sat: 1.08, con: 1.06 }];
function drLookAt(el) { const K = DR_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, j) => v + (b[k][j] - v) * f) : a[k] + (b[k] - a[k]) * f; return o; }
// outdoor light by sun elevation: soft overcast by day, a blue hour after sunset, then a dark snowy night
const DR_OUT = [{ el: 4, hemi: [0.6, 0.66, 0.78], hor: [0.56, 0.6, 0.68], zen: [0.46, 0.52, 0.62] }, { el: 0, hemi: [0.44, 0.5, 0.64], hor: [0.42, 0.46, 0.56], zen: [0.32, 0.38, 0.52] },
  { el: -4, hemi: [0.2, 0.27, 0.44], hor: [0.17, 0.22, 0.36], zen: [0.08, 0.12, 0.24] }, { el: -8, hemi: [0.08, 0.1, 0.18], hor: [0.06, 0.075, 0.13], zen: [0.028, 0.038, 0.075] }, { el: -13, hemi: [0.04, 0.05, 0.09], hor: [0.026, 0.033, 0.06], zen: [0.01, 0.013, 0.028] }];
function drOut(el) { const K = DR_OUT; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t), m = k => a[k].map((v, j) => v + (b[k][j] - v) * f); return { hemi: m('hemi'), hor: m('hor'), zen: m('zen') }; }
function drEnvPost(el, sd, dt) {
  const D = sstep(-8, 4, el), snow = ENV.snow || 0, U = SHU, S = ENV.sw, O = drOut(el), sky = O.hemi;
  hemi.color.setRGB(sky[0], sky[1], sky[2]); hemi.groundColor.setRGB(sky[0] * 0.95, sky[1] * 0.96, sky[2]); hemi.intensity = lerp(0.5, 0.42, D);
  U.uAmbCol.value.setRGB(sky[0] * hemi.intensity, sky[1] * hemi.intensity, sky[2] * hemi.intensity); U.uCoverAmb.value = 0.3; U.uCoverSpec.value = 0.3; U.uBounce.value.setRGB(0, 0, 0);
  sunLight.intensity *= (1 - 0.94 * snow) * (1 - 0.7 * sstep(0.4, 0.9, ENV.cloud) * (1 - snow));
  if (DR.dayL) { DR.dayL.intensity = 0.3 * D * (1 - 0.25 * snow); DR.dayL.color.setRGB(0.92, 0.95, 1.0); }
  const hz = O.hor; U.uHazeCol.value.setRGB(hz[0], hz[1], hz[2]); U.uHazeSun.value.setRGB(hz[0], hz[1], hz[2]); U.uHazeSunAmt.value = 0;
  U.uHazeDen.value = 0.004 + 0.007 * snow; U.uHazeY0.value = DR_G; U.uHazeK.value = 1 / 90; U.uHazeInt.value = 1;
  // the room's lights: lamps always lit, the chandelier and desk lamp from dusk
  const dusk = sstep(4, -2, el), chand = (S.string ? 1 : 0) * dusk, lamps = S.lanterns ? 1 : 0, desk = (S.barlamps ? 1 : 0) * dusk, fire = DR.fireFlick || 1;
  U.uLightOn.value.set(chand * 0.7, lamps * 0.55, D * 0.5 * (1 - 0.3 * snow), fire * 0.85);
  U.uPT0.value.setRGB(1.0, 0.95, 0.85); U.uPT1.value.setRGB(1.0, 0.95, 0.85); U.uPT2.value.setRGB(0.5, 0.95, 2.4); U.uPT3.value.setRGB(1.1, 0.85, 0.7);
  HALO_GRP.value.set(chand * 1.1, lamps * 0.9, DR.xmas ? 0.75 + 0.35 * dusk : 0, desk); if (DR.treeL) { DR.treeL.intensity = DR.xmas ? 0.5 : 0; DR.treeL.visible = DR.xmas; }
  for (const P of PLIGHTS) { const on = P.k === 'drChand' ? chand : P.k === 'drLampD' ? desk : lamps; P.L.intensity = on * P.mult; P.L.visible = on > 0.01; }
  if (MATS.drShade) MATS.drShade.emissiveIntensity = 0.05 + lamps * 0.6; if (MATS.drShadeD) MATS.drShadeD.emissiveIntensity = 0.05 + chand * 0.9;
  if (MATS.drBulb) MATS.drBulb.emissiveIntensity = 0.2 + 2.2 * Math.max(chand, lamps * 0.6); if (MATS.drTreeBulb) MATS.drTreeBulb.emissiveIntensity = 2.6;
  if (DR.spill) for (const m of DR.spill) m.opacity = (1 - D) * 0.07 * Math.max(lamps, chand);
  if (DR.snowU) DR.snowU.uCol.value.setRGB(0.3 + sky[0] * 0.9, 0.3 + sky[1] * 0.9, 0.34 + sky[2] * 0.85);
  if (DR.park) DR.park.material.color.setRGB(O.hor[0] * 1.7, O.hor[1] * 1.65, O.hor[2] * 1.5);
  if (DR.steamMat) DR.steamMat.uniforms.uL.value.setRGB(0.9 + 0.1 * D, 0.82 + 0.1 * D, 0.72 + 0.2 * D);
  const LK = drLookAt(el); U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con; if (U.uGradeN) U.uGradeN.value = 0;
  renderer.toneMappingExposure = lerp(0.84, 0.95, D) * LK.ex * (LOC.exposure || 1);
  if (DR.skyU) { const a = sstep(0.35, 0.85, ENV.cloud); DR.skyU.uA.value = a; DR.skyU.uHor.value.setRGB(hz[0] * 1.15, hz[1] * 1.15, hz[2] * 1.15); DR.skyU.uZen.value.setRGB(...O.zen); }
}
// ---------- per-frame life ----------
function drUpdate(dt) {
  const t = ENV.time;
  DR.flare = Math.max(0, (DR.flare || 0) - dt * 0.9); if (!SCENV.QA && Math.random() < dt / 8) { DR.flare = Math.min(1.2, DR.flare + rnd(0.3, 0.8)); drSpark(rndi(2, 5)); }
  const fl = 0.86 + 0.07 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1) + 0.05 * Math.sin(t * 17 + Math.sin(t * 5.3)) + 0.12 * DR.flare; DR.fireFlick = fl;
  DR.fireI.value = fl; if (DR.flameU) DR.flameU.value = 0.85 + 0.15 * fl + 0.25 * DR.flare;
  if (DR.fireL) { DR.fireL.intensity = 1.5 * fl; DR.fireL.position.x = DR.fx + 0.05 * Math.sin(t * 2.3); }
  if (!SCENV.QA && Math.random() < dt / 2.5) drSpark(1); drSparksUpdate(dt);
  const cp = camera.position; for (const m of DR.flames) m.rotation.y = Math.atan2(cp.x - m.position.x, cp.z - m.position.z); for (const m of DR.steamM) m.rotation.y = Math.atan2(cp.x - m.position.x, cp.z - m.position.z);
  if (DR.pend) DR.pend.rotation.z = 0.07 * Math.sin(PI * t);
  for (const h of DR.hands) h.m.rotation.z = -(h.kind === 'h' ? (ENV.hour % 12) / 12 : ENV.hour % 1) * TAU;
  if (DR.record && DR.music) DR.record.rotation.y -= dt * 8.2;
  DR.gust = clamp(0.35 + 0.35 * Math.sin(t * 0.17) * Math.sin(t * 0.061 + 1.3) + 0.6 * Math.max(0, Math.sin(t * 0.37 + 2.0)) ** 8, 0, 1.2);
  if (DR.snowU) { DR.snowU.uDrift.value.y += dt * (0.15 + 1.4 * DR.gust * DR.gust); DR.snowU.uDrift.value.x = Math.sin(t * 0.13) * 0.3; DR.snowU.uAmt.value = clamp(ENV.snow || 0, 0, 1); }
  DR.draft.value = 0.2 + 0.8 * DR.gust;
  if (DR.auto && ENV.hour > 17.6) { ENV.rate = 0; DR.auto = false; }
  drMirrorUpdate(false);
}
// ---------- sound: the fire, the longcase clock, wind in the trees, the house beyond the doors ----------
const DRS = {};
function drSoundInit(c, loop) {
  const fp = sndPanner(DR.fx, 0.6, -3.3, 2.5); fp.connect(SND.master); DRS.fireP = fp;
  { const s = loop(SND.pink), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320; const g = c.createGain(); g.gain.value = 0; s.connect(lp); lp.connect(g); g.connect(fp); DRS.roar = { g, lp }; }
  { const s = loop(SND.noise), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 0.6; const g = c.createGain(); g.gain.value = 0; s.connect(bp); bp.connect(g); g.connect(fp); DRS.hiss = g; }
  { const s = loop(SND.noise), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.5; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; const g = c.createGain(); g.gain.value = 0; s.connect(bp); bp.connect(lp); lp.connect(g); const p = sndPanner(-5.2, 1.8, 0.75, 4); g.connect(p); p.connect(SND.master); DRS.wind = { g, bp }; }
  DRS.clockP = sndPanner(DR.clockAt[0], DR.clockAt[1], DR.clockAt[2], 2); DRS.clockP.connect(SND.master);
  DRS.doorP = sndPanner(6.0, 1.2, 1.6, 3); { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; DRS.doorP.connect(lp); lp.connect(SND.master); }
  DRS.gramoP = sndPanner(DR.gramoAt[0], DR.gramoAt[1], DR.gramoAt[2], 2.5); DRS.gramoP.connect(SND.master);
  { const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 0.45; const g = c.createGain(); g.gain.value = 1.0; bp.connect(g); g.connect(DRS.gramoP); DRS.gramoIn = bp; }
  { const s = loop(SND.noise), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2800; const g = c.createGain(); g.gain.value = 0; s.connect(hp); hp.connect(g); g.connect(DRS.gramoP); DRS.surface = g; }
  DRS.next = { tick: 0, pop: c.currentTime + rnd(6, 14), house: c.currentTime + rnd(40, 90), half: null, hour: ENV.hour };
}
function drSoundUpdate(t) { if (!DRS.roar) return; const f = DR.fireFlick || 1, fla = DR.flare || 0;
  DRS.roar.g.gain.setTargetAtTime(0.2 * f + 0.12 * fla, t, 0.15); DRS.roar.lp.frequency.setTargetAtTime(240 + 150 * f + 300 * fla, t, 0.2); DRS.hiss.gain.setTargetAtTime(0.006 + 0.01 * fla, t, 0.3);
  const g = DR.gust || 0; DRS.wind.g.gain.setTargetAtTime((0.004 + 0.03 * g * g) * (0.6 + 0.4 * (ENV.snow || 0)), t, 0.6); DRS.wind.bp.frequency.setTargetAtTime(380 + 420 * g, t, 0.8);
  DRS.surface.gain.setTargetAtTime(DR.music ? 0.005 : 0, t, 0.2); if (DR.music && !DRS.mus) drMusicStart();
  SND.murmurBus.gain.setTargetAtTime(0, t, 0.1); SND.wind.g.gain.setTargetAtTime(0, t, 0.2); }
function drSoundTick(t) { const N = DRS.next; if (!N || !DRS.roar) return;
  if (N.tick < t) N.tick = Math.ceil(t); while (N.tick < t + 0.25) { drTick(N.tick, Math.round(N.tick) % 2); N.tick += 1; }
  const rate = 6 + 10 * (DR.flare || 0); let s = t; for (let k = 0; k < 6; k++) { s += -Math.log(1 - Math.random()) / rate; if (s > t + 0.1) break; drCrackle(s, Math.random() < 0.12 ? rnd(0.5, 1) : rnd(0.08, 0.4)); }
  if (t > N.pop) { drPop(t + 0.02); N.pop = t + rnd(9, 28); }
  if (t > N.house) { (Math.random() < 0.7 ? drCreak : drDistantClock)(t + 0.05); N.house = t + rnd(70, 160); }
  const hh = Math.floor(ENV.hour * 2), jump = Math.abs(ENV.hour - N.hour) > 0.05; N.hour = ENV.hour;
  if (N.half === null || jump) N.half = hh; else if (hh !== N.half) { N.half = hh; if (hh % 2 === 0) { const n = ((hh / 2) % 12) || 12; for (let i = 0; i < n; i++) drBong(t + 0.6 + i * 1.8, 1); } else drBong(t + 0.6, 0.6); }
  if (DR.music) drMusicTick(t); }
function drTick(t, odd) { const c = SND.ctx, s = c.createBufferSource(); s.buffer = SND.noise; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = odd ? 2300 : 2900; bp.Q.value = 6; const g = c.createGain(); env(g, t, 0.001, 0.06, 0.035); s.connect(bp); bp.connect(g); g.connect(DRS.clockP); s.start(t, Math.random() * 3); s.stop(t + 0.06);
  const o = c.createOscillator(); o.frequency.value = odd ? 780 : 900; const g2 = c.createGain(); env(g2, t, 0.001, 0.018, 0.05); o.connect(g2); g2.connect(DRS.clockP); o.start(t); o.stop(t + 0.07); }
function drCrackle(t, a) { const c = SND.ctx, s = c.createBufferSource(); s.buffer = SND.noise; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = rnd(1200, 6000); bp.Q.value = rnd(0.8, 3); const g = c.createGain(), d = rnd(0.004, 0.025); env(g, t, 0.0008, 0.25 * a, d); s.connect(bp); bp.connect(g); g.connect(DRS.fireP); s.start(t, Math.random() * 3.5); s.stop(t + d + 0.02); }
function drPop(t) { const c = SND.ctx; drCrackle(t, 1.6); for (let i = 0; i < 6; i++) drCrackle(t + rnd(0.01, 0.25), rnd(0.2, 0.6));
  const o = c.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.12); const g = c.createGain(); env(g, t, 0.002, 0.15, 0.15); o.connect(g); g.connect(DRS.fireP); o.start(t); o.stop(t + 0.2);
  DR.flare = Math.min(1.2, (DR.flare || 0) + 0.5); drSpark(rndi(4, 9)); }
function drBong(t, v) { const c = SND.ctx; for (const [f, a, d] of [[196, 0.05, 4.5], [392.8, 0.025, 3.2], [543, 0.02, 2.4], [1062, 0.008, 1.2], [1530, 0.004, 0.8]]) { const o = c.createOscillator(); o.frequency.value = f; const g = c.createGain(); env(g, t, 0.004, a * v, d); o.connect(g); g.connect(DRS.clockP); o.start(t); o.stop(t + d + 0.1); } }
function drCreak(t) { const c = SND.ctx, o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(rnd(90, 130), t); o.frequency.linearRampToValueAtTime(rnd(70, 160), t + 0.5); const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = rnd(500, 900); bp.Q.value = 9; const g = c.createGain(); g.gain.setValueAtTime(0.0001, t);
  for (let k = 0; k < 10; k++) g.gain.linearRampToValueAtTime(rnd(0.005, 0.025), t + 0.05 + k * 0.05); g.gain.linearRampToValueAtTime(0.0001, t + 0.6); o.connect(bp); bp.connect(g); g.connect(DRS.doorP); o.start(t); o.stop(t + 0.65); }
function drDistantClock(t) { const c = SND.ctx; for (let i = 0; i < 3; i++) for (const [f, a, d] of [[880, 0.012, 1.5], [1760, 0.005, 0.8]]) { const o = c.createOscillator(); o.frequency.value = f * (i === 1 ? 0.84 : 1); const g = c.createGain(); env(g, t + i * 0.9, 0.003, a, d); o.connect(g); g.connect(DRS.doorP); o.start(t + i * 0.9); o.stop(t + i * 0.9 + d); } }
// ---------- the gramophone: carols at Christmas, Greensleeves otherwise (all long out of copyright) ----------
const DR_TUNES = (() => { const C3 = 48, G2 = 43, F2 = 41, A2 = 45, E2 = 40, D3 = 50;
  const L1 = [[67, 3], [65, 1], [64, 2], [62, 2], [60, 2], [62, 2], [64, 2], [60, 2]], L2 = [[62, 1], [64, 1], [65, 1], [62, 1], [64, 3], [62, 1], [60, 2], [59, 2], [60, 4]];
  const deck = [...L1, ...L2, ...L1, ...L2, [62, 3], [64, 1], [65, 2], [62, 2], [64, 3], [65, 1], [67, 2], [62, 2], [64, 1], [66, 1], [67, 2], [69, 1], [71, 1], [72, 2], [71, 2], [69, 2], [67, 4], ...L1, [69, 1], [69, 1], [69, 1], [69, 1], [67, 3], [65, 1], [64, 2], [62, 2], [60, 4]].map(([n, d]) => [n + 12, d]);
  const silent = [[67, 3], [69, 1], [67, 2], [64, 6], [67, 3], [69, 1], [67, 2], [64, 6], [74, 4], [74, 2], [71, 6], [72, 4], [72, 2], [67, 6], [69, 4], [69, 2], [72, 3], [71, 1], [69, 2], [67, 3], [69, 1], [67, 2], [64, 6], [69, 4], [69, 2], [72, 3], [71, 1], [69, 2], [67, 3], [69, 1], [67, 2], [64, 6], [74, 4], [74, 2], [77, 3], [74, 1], [71, 2], [72, 6], [76, 6], [72, 3], [67, 1], [64, 2], [67, 3], [65, 1], [62, 2], [60, 12]];
  const gv = [[69, 1], [72, 2], [74, 1], [76, 1.5], [77, 0.5], [76, 1], [74, 2], [71, 1], [67, 1.5], [69, 0.5], [71, 1], [72, 2], [69, 1], [69, 1.5], [68, 0.5], [69, 1], [71, 2], [68, 1], [64, 2], [69, 1], [72, 2], [74, 1], [76, 1.5], [77, 0.5], [76, 1], [74, 2], [71, 1], [67, 1.5], [69, 0.5], [71, 1], [72, 1.5], [71, 0.5], [69, 1], [68, 1.5], [66, 0.5], [68, 1], [69, 3],
    [79, 3], [79, 1.5], [78, 0.5], [76, 1], [74, 2], [71, 1], [67, 1.5], [69, 0.5], [71, 1], [72, 2], [69, 1], [69, 1.5], [68, 0.5], [69, 1], [71, 2], [68, 1], [64, 3], [79, 3], [79, 1.5], [78, 0.5], [76, 1], [74, 2], [71, 1], [67, 1.5], [69, 0.5], [71, 1], [72, 1.5], [71, 0.5], [69, 1], [68, 1.5], [66, 0.5], [68, 1], [69, 3]];
  const bars = (roots, len) => roots.map(r => [r, len]);
  return { silent: { u: 0.33, mel: silent, bass: bars([C3, C3, C3, C3, G2, G2, C3, C3, F2, F2, C3, C3, F2, F2, C3, C3, G2, G2, C3, C3, C3, G2, C3, C3], 6) },
    deck: { u: 0.2, mel: deck, bass: bars([C3, C3, G2, C3, C3, C3, G2, C3, G2, C3, D3, G2, C3, C3, F2, C3], 8) },
    green: { u: 0.42, mel: gv, bass: [[0, 1], ...bars([A2, C3, G2, E2, A2, F2, E2, E2, A2, C3, G2, E2, A2, E2, A2, A2, C3, C3, G2, E2, A2, F2, E2, E2, C3, C3, G2, E2, A2, E2, A2], 3)] } }; })();
function drMusicStart() { if (!SND.ctx || !DRS.gramoIn) return; const t0 = SND.ctx.currentTime + 0.4; DRS.mus = { list: DR.xmas ? ['silent', 'deck'] : ['green'], k: 0, i: 0, b: 0, t: t0, tb: t0 }; }
function drMusicStop() { DRS.mus = null; }
function drMusicTick(t) { const M = DRS.mus; if (!M) return; const T = DR_TUNES[M.list[M.k % M.list.length]];
  while (M.t < t + 0.35) { if (M.i >= T.mel.length) { M.k++; M.i = 0; M.b = 0; M.t += 2.5; M.tb = M.t; return; } const [n, d] = T.mel[M.i++]; drNote(M.t, n, d * T.u, 0.05); M.t += d * T.u; }
  while (M.b < T.bass.length && M.tb < t + 0.35) { const [n, d] = T.bass[M.b++]; if (n) drNote(M.tb, n, d * T.u, 0.03, true); M.tb += d * T.u; } }
function drNote(t, n, dur, v, bass) { const c = SND.ctx, f = 440 * Math.pow(2, (n - 69) / 12), dd = Math.min(2.4, dur + 0.7);
  for (const [m, a, type] of bass ? [[1, 1, 'triangle'], [2, 0.3, 'sine']] : [[1, 1, 'triangle'], [2, 0.35, 'sine'], [3, 0.12, 'sine']]) { const o = c.createOscillator(); o.type = type; o.frequency.value = f * m; const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * a, t + 0.012); g.gain.exponentialRampToValueAtTime(v * a * 0.35, t + Math.max(0.05, Math.min(0.3, dur))); g.gain.exponentialRampToValueAtTime(0.0001, t + dd); o.connect(g); g.connect(DRS.gramoIn); o.start(t); o.stop(t + dd + 0.05); } }
function drPlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  g.fillStyle = '#e8eef2'; g.fillRect(0, 0, W, H); { const [a, b] = T(-4.5, -3.5); g.fillStyle = '#b07a3a'; g.fillRect(a, b, 9 * PLAN.ppm, 7 * PLAN.ppm); } { const [a, b] = T(-1.8, -2.55); g.fillStyle = '#8a2a2a'; g.fillRect(a, b, 4.6 * PLAN.ppm, 3.2 * PLAN.ppm); }
  { const [a, b] = T(DR.fx - 1.1, -3.5); g.fillStyle = '#f0ece6'; g.fillRect(a, b, 2.2 * PLAN.ppm, 0.42 * PLAN.ppm); } PLAN.img = cv; return cv; }
defineLoc({
  id: 'country', name: 'English Country House, 1925', short: 'A drawing room by the fire, winter 1925', brand: 'Country House', title: 'Country House · 1925',
  blurb: 'A snowy winter afternoon turning to evening by a roaring log fire, in the drawing room of an English country house.',
  lat: 51.33, lon: -1.36, tz: 0, bearing: 0, doy: 352, startHour: 15.5, weather: 'snow', exposure: 1.0, morningHour: 10.5,
  site: { x0: -6, z0: -5, x1: 6, z1: 5 }, nav: { x0: -4.5, z0: -3.5, res: 0.1, nx: 90, nz: 70 }, plan: { x0: -5, z0: -4, x1: 5, z1: 4 },
  spotIds: ['dr-chair', 'dr-fire', 'dr-window', 'dr-corner'], surfaceY: () => 0, walkable: (x, z) => x > -4.28 && x < 4.3 && z > -3.28 && z < 3.28,
  stages: [['Unpacking the photo textures', 6, () => drTexLoad()],
    ['Mixing the paint', 6, () => { genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); drCanvasTex(); drMats(); }],
    ['Building the drawing room', 10, () => { drRoom(); drFireplace(); }],
    ['Bringing in the furniture', 10, () => { drFurniture(); drXmas(); }],
    ['Laying the snow', 6, () => { drGarden(); drParkBand(); }]],
  afterMerge: () => { SCENV.ok = true; SCENV.key = ''; drAfterMerge(); }, update: dt => drUpdate(dt), spots: () => drSpots(),
  seats: () => [{ id: 'main', label: 'The olive velvet armchair', spot: 'dr-chair' }, { id: 'second', label: 'The burgundy armchair', pose: () => drSeatPose(DR.chair2, [0.25, 0.72, -2.95]) }, { id: 'sofa', label: 'The sofa', pose: () => ({ p: [3.5, -1.3], y: 1.12, look: [-2, 1.05, -1.9], walk: [2.55, -0.15] }) }],
  start: () => { camera.far = 3000; camera.updateProjectionMatrix(); setMode('walk'); WALK.x = 0.5; WALK.z = 0.6; WALK.y = 1.6; WALK.yaw = 0; WALK.pitch = 0; WALK.seat = null; TOUR.i = 0; drUI();
    if (!SCENV.QA) { sitAt(SPOTS[0]); ENV.sunset = null; ENV.hour = 15.5; ENV.rate = 0.0017; DR.auto = true; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: 'Drag to look and tap the floor to walk. Tap a lamp or the chandelier to switch it, the fire to poke it, the gramophone for music and the doors to decorate for Christmas.',
  groupNames: { string: 'Chandelier', lanterns: 'Table lamps', barlamps: 'Desk lamp' }, sunsetLede: 'Settle by the fire and watch the snowy afternoon fade into a winter evening.', music: 'none', ambience: 'country', quiet: true,
  soundInit: (c, loop) => drSoundInit(c, loop), soundUpdate: t => drSoundUpdate(t), soundTick: t => drSoundTick(t), murmurPos: () => [8, 1.2, 1.6], clinkSpots: () => [[8, 1, 1.6]],
  action: act => drAction(act),
  plights: [['drChand', 6.6, 0, 0.36, 0xffd29a], ['drLampT', 4.2, 1, 0.44, 0xffc080], ['drLampS', 4.2, 1, 0.4, 0xffc080], ['drLampD', 3.2, 3, 0.4, 0xffc888]],
  envPost: (el, sd, dt) => drEnvPost(el, sd, dt), qaKeys: [['by the fire', [0.5, -2.2]], ['window', [-3.85, -0.35]], ['desk', [-2.2, 1.85]], ['doors', [3.9, 1.6]]], qaWalk: [0.5, 0.6],
  rainCover: () => [-4.5, -3.5, 4.5, 3.5, 3.8], planImage: () => drPlanImage(), recenterYaw: 0, barAlways: false, lightsEl: 0, sceneEnv: true, sceneEnvY: 1.3, shadowR: 7
});
