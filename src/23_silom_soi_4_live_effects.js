// ===================== 23 SILOM SOI 4: LIVE EFFECTS, SHOWER, MUSIC AND STREET SOUND =====================
function bkFan(x, y, z, ry) { const g = new THREE.Group(), head = new THREE.Group(), blades = new THREE.Group(), dk = MATS.bkChair, cream = MATS.bkCream;
  g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); const br = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.06), dk); br.position.set(-0.08, 0, 0); g.add(br); g.add(head); head.position.set(0.02, 0, 0);
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.14, 12), cream); motor.rotation.z = PI / 2; head.add(motor);
  for (const r of [0.2, 0.13]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 4, 24), dk); ring.rotation.y = PI / 2; ring.position.x = 0.14; head.add(ring); }
  for (let k = 0; k < 12; k++) { const a = k * TAU / 12, sp = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, 0.2), dk); sp.position.set(0.14, Math.sin(a) * 0.1, Math.cos(a) * 0.1); sp.rotation.x = -a; head.add(sp); }
  blades.position.x = 0.13; head.add(blades); for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(ellG(0.004, 0.09, 0.045, 8, 4), stdMat('bkBlade', { color: 0x4a7ab8, roughness: 0.4, side: THREE.DoubleSide, tile: 1 }, { noWet: true })); b.position.set(0, Math.cos(k * TAU / 3) * 0.09, Math.sin(k * TAU / 3) * 0.09); b.rotation.x = -k * TAU / 3; b.rotation.y = 0.35; blades.add(b); }
  BK.fans.push({ head, blades, ph: Math.random() * 6 }); }
function bkWorld() {
  SHU.uPT1.value.set(1, 0.42, 3.0); SHU.uPT2.value.set(0.42, 0.62, 4.2); SHU.uPT3.value.set(1, 0.2, 0.42);
  bkFan(-7.05, 2.55, -4.5, 0); bkFan(2.95, 2.5, 4.3, PI);
  // drips from the awning edge after rain
  { const N = 140, P = new Float32Array(N * 3), ph = new Float32Array(N); for (let i = 0; i < N; i++) { P[i * 3] = rnd(-7.2, -0.3); P[i * 3 + 1] = 2.72; P[i * 3 + 2] = -1.44 + rnd(-0.03, 0.03); ph[i] = Math.random(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1)); BK.dripU = { uT: SHU.uTime, uK: { value: 0 } };
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: BK.dripU, vertexShader: 'attribute float aPh; uniform float uT; varying float vA; void main(){ float c = fract(uT * 0.45 + aPh * 7.3); vec3 p = position; float f = clamp((c - 0.55) / 0.45, 0.0, 1.0); p.y -= 2.72 * f * f; vA = c > 0.55 ? 1.0 : 0.35; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(40.0 / -mv.z, 1.5, 9.0); }',
      fragmentShader: 'uniform float uK; varying float vA; void main(){ vec2 c = gl_PointCoord - 0.5; float e = c.x * c.x / 0.06 + c.y * c.y / 0.25; if (e > 1.0) discard; gl_FragColor = vec4(vec3(0.9, 0.85, 1.0), (1.0 - e) * vA * uK * 0.8); }' });
    BK.drips = new THREE.Points(g, m); BK.drips.frustumCulled = false; scene.add(BK.drips); }
  // the Skytrain over Silom Road, and the traffic below
  { const g = new THREE.Group(), body = stdMat('bkTrain', { color: 0xd8dce0, roughness: 0.4, metalness: 0.3, tile: 1 }, { noWet: true }); for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(3, 3.1, 20.5), body); c.position.set(0, 0, k * 21); g.add(c); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(18, 1.0), MATS.bkWinC); w.position.set(s * 1.51, 0.3, k * 21); w.rotation.y = s * PI / 2; g.add(w); } }
    g.position.set(84, 14.9, -400); scene.add(g); BK.bts = { g, z: -400, v: 0, next: 25 }; }
  { const N = 24, P = new Float32Array(N * 3), C = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const lane = i % 2, red = lane === 1; C.set(red ? [1, 0.12, 0.08] : [1, 0.95, 0.8], i * 3); P[i * 3] = lane ? 86 : 82; P[i * 3 + 1] = 0.7; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); BK.cars = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.45, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: BK.glowTex })); BK.cars.frustumCulled = false; scene.add(BK.cars); BK.carPh = Array.from({ length: N }, () => Math.random()); }
  // humid city glow in the sky above the soi
  { const dm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, uniforms: {}, vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec3 vD; void main(){ float h = clamp(vD.y, 0.0, 1.0); vec3 c = mix(vec3(0.36, 0.2, 0.24), vec3(0.03, 0.025, 0.05), smoothstep(0.0, 0.55, h)); gl_FragColor = vec4(c, 0.88); }' });
    const d = new THREE.Mesh(new THREE.SphereGeometry(380, 24, 12), dm); d.renderOrder = -5; d.position.set(10, 0, 0); scene.add(d); }
  BK.neonM.forEach((m, i) => { m.userData.base = m.emissiveIntensity; });
  bkGlowFlush(); bkStreetFlush(); bkCrowdBuild(); bkMenBuild();
}
function bkEnergy() { const h = ENV.hour; return h < 18 ? 0.25 : clamp(0.3 + (h - 21.5) * 1.2, 0.3, 1); }
function bkUpdate(dt) {
  BK.t += dt; const t = BK.t, E = bkEnergy(); bkCrowdUpdate(dt); bkMenUpdate(dt); bkStreetUpdate(t); if (VR.active) BKR.on.value = 0;
  if (BK.mqM) { const ph = Math.floor(t / 0.45) % 2; if (ph !== BK.mqPh) { BK.mqPh = ph; BK.mqM.emissiveMap = BK.mq[ph]; } }
  BK.neonM.forEach((m, i) => { const b = m.userData.base || 1.8; let k = 1; if (i % 4 === 1) k = 0.93 + 0.07 * Math.sin(t * 1.6 + i); if (i === 5 && Math.sin(t * 0.37) > 0.995) k = 0.25; m.emissiveIntensity = b * k * (0.85 + 0.15 * E); });
  if (MATS.bkBulb) MATS.bkBulb.emissiveIntensity = 2.0 + 0.5 * E;
  for (const f of BK.fans) { f.head.rotation.y = Math.sin(t * 0.35 + f.ph) * 0.6; f.blades.rotation.x += dt * 18; }
  // the club door opens now and then: brighter light, louder music, a cheer
  BK.doorT -= dt; if (BK.doorT < 0) { BK.doorOpen = 6.5; BK.doorT = rnd(45, 100); BK.cheer = true; } if (BK.doorOpen > 0) BK.doorOpen -= dt; BK.doorK += ((BK.doorOpen > 0 ? 1 : 0) - BK.doorK) * Math.min(1, dt * 3); if (BK.doorM) BK.doorM.emissiveIntensity = 0.9 + 2.2 * BK.doorK;
  // the shower: around 22:30 a tropical downpour for two and a half minutes, then dripping awnings and a glossy street
  if (!SCENV.QA && BK.auto) { const h = ENV.hour; if (!BK.rainDone && BK.rainT === null && h >= 22.45 && h < 23.5 && ENV.weather !== 'rain') { setWeather('rain'); BK.rainT = 0; }
    if (BK.rainT !== null) { BK.rainT += dt; if (BK.rainT > 150) { setWeather('clear'); BK.rainDone = true; BK.rainT = null; } } if (h >= 23.0 && ENV.rate) ENV.rate = 0; }
  if (ENV.weather !== 'rain' && ENV.rain < 0.3) { if (ENV.wet < 0.62) ENV.wet = 0.62; else ENV.wet += dt / 90 * 0.8; }
  if (BK.rl) BK.rl.w.value = 0.1 + 1.1 * ENV.wet * ENV.wet;
  if (BK.dripU) BK.dripU.uK.value = Math.max(ENV.rain, (BK.rainDone || ENV.wet > 0.6) ? sstep(0.4, 0.75, ENV.wet) : 0);
  // Skytrain and traffic on Silom Road
  if (BK.bts) { const b = BK.bts; if (b.v === 0) { b.next -= dt; if (b.next < 0) { b.v = 13 * (Math.random() < 0.5 ? 1 : -1); b.z = b.v > 0 ? -160 : 160; } } else { b.z += b.v * dt; b.g.position.z = b.z - (b.v > 0 ? 0 : 63); if (Math.abs(b.z) > 170) { b.v = 0; b.next = rnd(60, 110); b.g.position.z = -400; } } }
  if (BK.cars) { const p = BK.cars.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const lane = i % 2, ph = (BK.carPh[i] + t * (0.035 + (i % 3) * 0.006)) % 1; p.setZ(i, lane ? 70 - ph * 140 : -70 + ph * 140); } p.needsUpdate = true; }
}
// ---------- the drinks menu ----------
function bkMenuCard() { let el = document.getElementById('menuCard'); if (el) { el.remove(); return; }
  el = document.createElement('div'); el.id = 'menuCard'; el.style.cssText = 'position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(8,6,14,.6);padding:24px';
  const rows = [['Siam Lager', '120'], ['Cocktail of the night', '180'], ['Mojito', '200'], ['Mai Tai', '220'], ['Gin & tonic', '180'], ['Tequila shot', '100'], ['Thai iced tea', '70'], ['Soda water', '40']].map(([n, p]) => `<div style="display:flex;justify-content:space-between;margin:7px 0"><span>${n}</span><span style="color:#ffcc66">${p} ฿</span></div>`).join('');
  el.innerHTML = `<div style="max-width:320px;width:100%;background:#141018;color:#fff;border-radius:10px;padding:22px;box-shadow:0 0 0 2px #ffcc66,0 0 30px rgba(80,120,255,.5);font-family:Arial,sans-serif;font-size:16px"><div style="text-align:center;font-weight:900;font-size:24px;letter-spacing:.1em;color:#7aa0ff">SAPPHIRE BAR</div><div style="text-align:center;color:#ffcc66;margin-bottom:12px">เครื่องดื่ม · Drinks</div>${rows}<div style="text-align:center;font-size:12px;color:#aaa;margin-top:12px">Happy hour 18:00–21:00 · tap to close</div></div>`;
  el.onclick = () => el.remove(); document.body.appendChild(el); }
// ---------- original music, made in code ----------
const BKS = {}, bkMtof = m => 440 * Math.pow(2, (m - 69) / 12);
function bkVenue(c, pos, vol, lp, ref) { const g = c.createGain(); g.gain.value = vol; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = 0.5; const p = sndPanner(pos[0], pos[1], pos[2], ref || 3); g.connect(f); f.connect(p); p.connect(SND.amb); return { g, f, p, t: 0, step: 0 }; }
function bkEnv(c, t0, a, d, v) { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d); return g; }
function bkKick(c, out, t0, v) { const o = c.createOscillator(), g = bkEnv(c, t0, 0.003, 0.3, v); o.frequency.setValueAtTime(150, t0); o.frequency.exponentialRampToValueAtTime(42, t0 + 0.12); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.36); }
function bkNz(c, out, t0, type, f, q, a, d, v) { const s = c.createBufferSource(); s.buffer = SND.noise; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = bkEnv(c, t0, a, d, v); s.connect(fl); fl.connect(g); g.connect(out); s.start(t0, Math.random() * 1.5); s.stop(t0 + a + d + 0.03); }
function bkTone(c, out, t0, freqs, type, a, d, v, lp, det) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = 1.5; const g = bkEnv(c, t0, a, d, v); f.connect(g); g.connect(out); for (const fr of freqs) for (const dt of (det ? [-det, det] : [0])) { const o = c.createOscillator(); o.type = type; o.frequency.value = fr; o.detune.value = dt; o.connect(f); o.start(t0); o.stop(t0 + a + d + 0.05); } }
const BK_POP = { bpm: 124, ch: [[57, 60, 64], [57, 60, 65], [55, 60, 64], [55, 59, 62]], bass: [45, 41, 48, 43], lead: [69, 0, 72, 0, 76, 0, 74, 72, 0, 69, 0, 72, 0, 0, 67, 0, 69, 0, 72, 0, 76, 0, 79, 0, 76, 74, 0, 72, 0, 74, 0, 0] };
function bkPop(c, V, t, st, E) { const s = st % 16, bar = Math.floor(st / 16) % 4, o = V.g;
  if (s % 4 === 0) bkKick(c, o, t, 0.85); if (s === 4 || s === 12) { bkNz(c, o, t, 'bandpass', 1500, 0.8, 0.002, 0.15, 0.3); bkNz(c, o, t + 0.012, 'bandpass', 1900, 0.8, 0.002, 0.09, 0.2); }
  if (s % 4 === 2) bkNz(c, o, t, 'highpass', 7500, 0.7, 0.001, 0.04, 0.14); else if (E > 0.5 && s % 2 === 1) bkNz(c, o, t, 'highpass', 9500, 0.7, 0.001, 0.025, 0.05);
  if (s % 4 === 2 || s === 15) bkTone(c, o, t, [bkMtof(BK_POP.bass[bar] + (s === 15 ? 7 : 0))], 'sawtooth', 0.005, 0.17, 0.24, 420);
  if (s === 3 || s === 7 || s === 11) bkTone(c, o, t, BK_POP.ch[bar].map(bkMtof), 'square', 0.004, 0.11, 0.05, 2200, 7);
  if (E > 0.38) { const n = BK_POP.lead[st % 32]; if (n) bkTone(c, o, t, [bkMtof(n + 12)], 'triangle', 0.01, 0.2, 0.08, 4200); } }
const BK_DEEP = { bpm: 120, pads: [[62, 65, 69, 72, 76], [57, 60, 64, 67, 71]], bass: [38, 45] };
function bkDeep(c, V, t, st, E, thumpOnly) { const s = st % 16, bar = Math.floor(st / 32) % 2, o = V.g;
  if (s % 4 === 0) bkKick(c, o, t, 0.85); if (s === 0 || s === 10) bkTone(c, o, t, [bkMtof(BK_DEEP.bass[bar])], 'sine', 0.01, 0.4, 0.32, 300); if (thumpOnly) return;
  if (s === 4 || s === 12) bkNz(c, o, t, 'bandpass', 2600, 4, 0.001, 0.05, 0.1); if (s % 4 === 2) bkNz(c, o, t, 'highpass', 6500, 0.6, 0.004, 0.16, 0.08);
  if (st % 32 === 0) bkTone(c, o, t, BK_DEEP.pads[bar].map(bkMtof), 'sawtooth', 0.6, 3.4, 0.04, 800 + 500 * E, 8); }
// ---------- street sounds ----------
function bkSoundInit(c, loop) { const mk = (buf, type, f, q, gain, pos, ref) => { const s = loop(buf), fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.value = gain; s.connect(fl); fl.connect(g); if (pos) { const p = sndPanner(pos[0], pos[1], pos[2], ref || 3); g.connect(p); p.connect(SND.amb); } else g.connect(SND.amb); return { s, f: fl, g }; };
  BKS.pop = bkVenue(c, [-3.8, 1.6, -5.6], 0.24, 3200); BKS.deep = bkVenue(c, [0.3, 1.6, 5.4], 0.19, 2600); BKS.club = bkVenue(c, [5.0, 1.4, 4.8], 0.06, 320);
  BKS.traffic = mk(SND.pink, 'lowpass', 260, 0.7, 0.08, [78, 1, 0], 25); BKS.fan1 = mk(SND.noise, 'bandpass', 130, 3, 0.012, [-7.0, 2.5, -4.5], 1.5); BKS.fan2 = mk(SND.noise, 'bandpass', 140, 3, 0.01, [2.9, 2.5, 4.3], 1.5);
  BKS.awn = sndPanner(-3.7, 3.0, -2.4, 2); BKS.awn.connect(SND.amb); BKS.edge = sndPanner(-3.0, 2.0, -1.4, 2); BKS.edge.connect(SND.amb); BKS.next = {};
  // things you can see: the satay cart's fat spitting, the transformers of the nearest tubes humming, two bars' glasses
  BKS.siz = mk(SND.noise, 'highpass', 4200, 0.6, 0.02, [12.4, 1.1, -2.35], 2.5); BKS.brew = mk(SND.pink, 'lowpass', 420, 1, 0.02, [12.9, 1.1, -2.35], 1.5);
  for (const [x, y, z, v] of [[-0.45, 1.95, -4.3, 0.006], [3.4, 2.95, -3.0, 0.004], [3.2, 3.05, 2.9, 0.004]]) { const p = sndPanner(x, y, z, 1.2), g = c.createGain(), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 300; f.Q.value = 0.7; g.gain.value = v; for (const [hz, a] of [[100, 1], [200.4, 0.5], [300, 0.35], [600.7, 0.12]]) { const o = c.createOscillator(), h = c.createGain(); o.type = 'sawtooth'; o.frequency.value = hz; h.gain.value = a; o.connect(h); h.connect(f); o.start(); } f.connect(g); g.connect(p); p.connect(SND.amb); } }
function bkSoundUpdate(t) { if (!BKS.pop) return; const E = bkEnergy(), dk = BK.doorK || 0;
  BKS.pop.g.gain.setTargetAtTime(0.18 + 0.1 * E, t, 0.5); BKS.deep.g.gain.setTargetAtTime(0.14 + 0.08 * E, t, 0.5); BKS.club.g.gain.setTargetAtTime(0.05 + 0.24 * dk, t, 0.25); BKS.club.f.frequency.setTargetAtTime(320 + 2600 * dk, t, 0.25); }
function bkApplause(t0, pos, dur, vol) { const c = SND.ctx, p = sndPanner(pos[0], pos[1], pos[2], 3); p.connect(SND.amb); const n = Math.floor(dur * 45);
  for (let i = 0; i < n; i++) { const tt = Math.random() * dur, env = Math.sin(PI * tt / dur); bkNz(c, p, t0 + tt, 'bandpass', 900 + Math.random() * 1800, 1.1, 0.001, 0.03, vol * (0.3 + 0.7 * env) * (0.6 + Math.random() * 0.4)); }
  bkNz(c, p, t0 + 0.2, 'bandpass', 1100, 1.4, dur * 0.3, dur * 0.6, vol * 0.25); }
function bkSoundTick(t) { const c = SND.ctx; if (!c || !BKS.pop) return; const E = bkEnergy(), N = BKS.next;
  for (const [V, fn, bpm, a] of [[BKS.pop, bkPop, 124, 0], [BKS.deep, bkDeep, 120, 0], [BKS.club, bkDeep, 126, 1]]) { if (V.t < t) V.t = t + 0.08; while (V.t < t + 0.3) { fn(c, V, V.t, V.step, E, a); V.step++; V.t += 60 / bpm / 4; } }
  if (BK.cheer) { BK.cheer = false; bkApplause(t + 0.3, [5.0, 1.6, 5.2], 2.2, 0.05); }
  if (ENV.hour > 21.9 && (N.appl === undefined || t > N.appl)) { if (N.appl !== undefined) bkApplause(t + 0.1, [1.0, 1.8, 7.5], 3.5 + Math.random() * 2, 0.06); N.appl = t + rnd(70, 140); }
  if (N.moto === undefined || t > N.moto) { if (N.moto !== undefined) { const o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = bkEnv(c, t, 1.2, 1.8, 0.09), p = sndPanner(76, 0.8, -30, 18), dir = Math.random() < 0.5 ? 1 : -1;
      o.type = o2.type = 'sawtooth'; o.frequency.setValueAtTime(85, t); o.frequency.linearRampToValueAtTime(115, t + 1.4); o.frequency.linearRampToValueAtTime(95, t + 3); o2.frequency.setValueAtTime(171, t); o2.frequency.linearRampToValueAtTime(228, t + 1.4); f.type = 'lowpass'; f.frequency.value = 800;
      if (p.positionZ) { p.positionZ.setValueAtTime(-30 * dir, t); p.positionZ.linearRampToValueAtTime(30 * dir, t + 3); } o.connect(f); o2.connect(f); f.connect(g); g.connect(p); p.connect(SND.amb); o.start(t); o2.start(t); o.stop(t + 3.1); o2.stop(t + 3.1); } N.moto = t + rnd(6, 16); }
  // the cart: the fat flares up now and then, and the ladle rings on the wok; a tube that stutters crackles; crates and glasses at the bars
  if (BKS.siz && (N.siz === undefined || t > N.siz)) { const g = BKS.siz.g.gain; g.setTargetAtTime(0.05 + Math.random() * 0.03, t, 0.08); g.setTargetAtTime(0.014, t + 0.5 + Math.random() * 1.2, 0.6); N.siz = t + rnd(3, 8); }
  if (N.wok === undefined || t > N.wok) { if (N.wok !== undefined) { const p = sndPanner(12.6, 1.0, -2.3, 2.5), n = 2 + Math.floor(Math.random() * 4); p.connect(SND.amb); for (let k = 0; k < n; k++) for (const [f, a] of [[1240, 1], [2210, 0.6], [3470, 0.35]]) bkTone(c, p, t + k * (0.16 + Math.random() * 0.06), [f * (1 + Math.random() * 0.02)], 'sine', 0.001, 0.12, 0.05 * a, 9000); } N.wok = t + rnd(7, 18); }
  if (BKN.zap !== undefined && Math.random() < 0.5) { const p = sndPanner(11.0, 3.3, -2.6, 2.5); p.connect(SND.amb); bkNz(c, p, t + Math.random() * 0.1, 'bandpass', 2400 + Math.random() * 1500, 3, 0.001, 0.015, 0.05); }
  if (N.crate === undefined || t > N.crate) { if (N.crate !== undefined) { const at = Math.random() < 0.5 ? [5.8, 0.8, 3.0] : [2.0, 1.1, -4.0], p = sndPanner(at[0], at[1], at[2], 2); p.connect(SND.amb); for (let k = 0; k < 5; k++) bkTone(c, p, t + k * 0.05 + Math.random() * 0.05, [2300 + Math.random() * 2600], 'sine', 0.001, 0.14, 0.02, 9000); } N.crate = t + rnd(16, 40); }
  if (N.horn === undefined || t > N.horn) { if (N.horn !== undefined) { const p = sndPanner(78, 1, rnd(-25, 25), 15); p.connect(SND.amb); for (const [d, fr] of [[0, 520], [0.2, 650]]) bkTone(c, p, t + d, [fr], 'square', 0.005, 0.13, 0.03, 2000); } N.horn = t + rnd(25, 60); }
  if (N.step === undefined || t > N.step) { if (N.step !== undefined) { const x = rnd(-6, 7), z = rnd(-2.5, 2.5), p = sndPanner(x, 0, z, 2); p.connect(SND.amb); for (let k = 0; k < 6; k++) bkNz(c, p, t + k * 0.45 + Math.random() * 0.05, 'bandpass', 1100, 1.2, 0.001, 0.05, 0.05); } N.step = t + rnd(12, 30); }
  if (ENV.rain > 0.2) for (let k = 0; k < 9; k++) bkNz(c, BKS.awn, t + Math.random() * 0.1, 'highpass', 2600 + Math.random() * 2600, 0.8, 0.001, 0.02 + Math.random() * 0.02, 0.025 * ENV.rain);
  if (ENV.rain > 0.2 && Math.random() < 0.5) bkNz(c, BKS.awn, t + Math.random() * 0.1, 'bandpass', 700, 1.5, 0.002, 0.05, 0.04 * ENV.rain);
  const dk = BK.dripU ? BK.dripU.uK.value : 0; if (dk > 0.2 && ENV.rain < 0.1 && Math.random() < 0.35 * dk) bkTone(c, BKS.edge, t + Math.random() * 0.1, [1300 + Math.random() * 900], 'sine', 0.001, 0.07, 0.03, 6000);
}


// warm bars, wet stone, neon as the accent: less of the purple that used to lie over everything (Ollie's target picture, 29 Dec 2026)
function bkEnvPost(el) { const U = SHU, n = 1 - sstep(-6, 2, el); U.uGrOn.value = 1; U.uGrLift.value.set(0, 0, 0); U.uGrGain.value.set(1 + 0.03 * n, 1 + 0.02 * n, 1 - 0.1 * n); U.uGrGam.value.set(1, 1, 1); U.uGrSat.value = 1 - 0.1 * n; U.uGrCon.value = 1 + 0.06 * n; }
