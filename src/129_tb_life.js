// ===================== 129 TROMBETA BATH: STEAM AND WATER, LIGHT, SOUND, VIEWPOINTS, defineLoc =====================
// ---------- moving things: steam (sprites), the running showers, bubbles, the film ----------
function tbLife() {
  const [c, g] = kitCv(128, 128); let s = 7; const rr = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 26; k++) { const x = 30 + rr() * 68, y = 30 + rr() * 68, r = 18 + rr() * 26, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  { const d = g.getImageData(0, 0, 128, 128), a = d.data; for (let i = 0; i < 128 * 128; i++) { const x = i % 128 - 64, y = Math.floor(i / 128) - 64, f = clamp(1 - Math.hypot(x, y) / 62, 0, 1); a[i * 4 + 3] = Math.min(255, a[i * 4 + 3] * f * f * 1.6); } g.putImageData(d, 0, 0); }
  const puff = canvasTex(c); TB.puffs = [];
  const add = (x0, x1, z0, z1, y0, y1, n, sz, op, col, kind) => { for (let k = 0; k < n; k++) { const m = new THREE.SpriteMaterial({ map: puff, color: new THREE.Color(col), transparent: true, depthWrite: false, opacity: 0, fog: false }), sp = new THREE.Sprite(m);
    const o = { x: lerp(x0, x1, rr()), y: lerp(y0, y1, rr()), z: lerp(z0, z1, rr()), x0, x1, z0, z1, y0, y1, ph: rr() * 9, sz: sz * (0.7 + rr() * 0.6), op, kind }; sp.position.set(o.x, o.y, o.z); sp.scale.setScalar(o.sz); sp.renderOrder = 6; scene.add(sp); TB.puffs.push([sp, o]); } };
  add(11.9, 13.9, 8.0, 10.2, 0.4, 2.2, 12, 1.9, 0.85, 0xdfe6ee, 'steam'); add(13.3, 15.3, 1.6, 3.6, 0.7, 1.4, 4, 0.9, 0.14, 0xbfe8f8, 'tub');
  add(15.0, 16.4, 8.3, 9.9, 1.3, 2.2, 3, 1.2, 0.0, 0xf0e0d0, 'loyly'); for (const [x, z] of TB.showers) add(x - 0.3, x + 0.3, z - 0.4, z + 0.1, 1.4, 2.3, 2, 0.9, 0.12, 0xe8eef4, 'shower');
  // the running showers: streaks of water falling in a cone, scrolling
  { const [sc, sg] = kitCv(64, 256); sg.clearRect(0, 0, 64, 256); for (let k = 0; k < 60; k++) { const x = rr() * 64, y = rr() * 256, l = 20 + rr() * 60; const gr = sg.createLinearGradient(x, y, x, y + l); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,' + (0.3 + rr() * 0.5) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)'); sg.fillStyle = gr; sg.fillRect(x, y, 1.2, l); }
    const t = canvasTex(sc); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1.2); TB.streamT = t;
    const m = new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(0.28, 0.32, 0.36), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    for (const [x, z] of TB.showers) { const mm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.24, 2.22, 18, 1, true), m); mm.position.set(x, 1.13, z); mm.renderOrder = 5; scene.add(mm); } }
  // bubbles breaking on the jacuzzi's surface
  { const N = 40, p = new Float32Array(N * 3), g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(p, 3)); TB.bub = { p, g: g2, st: [] };
    for (let k = 0; k < N; k++) TB.bub.st.push({ a: rr() * TAU, r: 0.2 + rr() * 0.95, sp: 0.2 + rr() * 0.6, ph: rr() });
    const [dc, dg] = kitCv(32, 32), dgr = dg.createRadialGradient(16, 16, 0, 16, 16, 15); dgr.addColorStop(0, 'rgba(255,255,255,0)'); dgr.addColorStop(0.6, 'rgba(255,255,255,0.5)'); dgr.addColorStop(0.8, 'rgba(255,255,255,0.9)'); dgr.addColorStop(1, 'rgba(255,255,255,0)'); dg.fillStyle = dgr; dg.fillRect(0, 0, 32, 32);
    const m = new THREE.PointsMaterial({ map: canvasTex(dc), color: new THREE.Color(0.8, 0.95, 1), size: 0.022, transparent: true, opacity: 0.7, depthWrite: false, sizeAttenuation: true }); const pts = new THREE.Points(g2, m); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts); }
}
function tbUpdate(dt) { if (!TB.ready) return; const t = ENV.time, T = TB.tub;
  TB.warm = (TB.warm === undefined ? 30 : TB.warm) - 1; const cp = camera.position, room = tbRoom(cp.x, cp.z), near = o => o.kind === 'steam' ? room === 'T' || (room === 'H' && cp.z > 5.5 && Math.abs(cp.x - 12.6) < 3) : o.kind === 'loyly' ? room === 'N' : o.kind === 'shower' ? room === 'S' || room === 'H' : room === 'H' || room === 'L';
  TB.burst = Math.max(0, TB.burst - dt / 14); TB.loyly = Math.max(0, TB.loyly - dt / 18);
  const WT = TEX.tbWaterT; if (WT) { const j = 0.35 + 0.65 * TB.jets; WT.normal.offset.set(Math.sin(t * 0.21) * 0.3 + t * 0.05 * j, t * 0.037 * j); }
  if (MATS.tbWater) MATS.tbWater.normalScale.setScalar(0.25 + 0.55 * TB.jets);
  for (const [sp, o] of TB.puffs) { const k = o.kind, w = t * 0.05 + o.ph;
    const op = k === 'steam' ? o.op * (0.75 + 0.5 * TB.burst) : k === 'tub' ? o.op * (0.4 + 0.6 * TB.jets) : k === 'loyly' ? 0.45 * TB.loyly : o.op;
    o.y += dt * (k === 'loyly' ? 0.25 : 0.05); if (o.y > o.y1) o.y = o.y0; sp.position.set(o.x + Math.sin(w * 1.3) * 0.25, o.y, o.z + Math.cos(w) * 0.25);
    sp.material.opacity = op * sstep(o.y0, o.y0 + 0.3, o.y) * (1 - sstep(o.y1 - 0.4, o.y1, o.y)); sp.material.rotation = w * 0.4; sp.visible = sp.material.opacity > 0.004 && (TB.warm > 0 || near(o)); }
  if (TB.streamT) TB.streamT.offset.y = (TB.streamT.offset.y + dt * 2.6) % 1;
  { const B = TB.bub, n = B.st.length, lv = TB.jets; for (let k = 0; k < n; k++) { const s = B.st[k]; s.ph += dt * s.sp * (0.6 + lv); if (s.ph > 1) { s.ph -= 1; s.a = Math.random() * TAU; s.r = 0.15 + Math.random() * 1.0; }
    B.p[k * 3] = T.x + Math.cos(s.a + s.ph) * s.r; B.p[k * 3 + 1] = T.wy + 0.004 + (lv > 0.1 ? 0.008 * Math.sin(s.ph * 9) : -1); B.p[k * 3 + 2] = T.z + Math.sin(s.a + s.ph) * s.r; } B.g.attributes.position.needsUpdate = true; }
  TB.ft = (TB.ft || 0) + dt; if (TB.ft > 0.15) { TB.ft = 0; tbFilm(t); } }
// ---------- light: no sun underground; the light groups are the ceiling lights (string), the lamps (lanterns) and the neon (barlamps) ----------
function tbEnvPost(el, sd, dt) {
  const S = ENV.sw, td = ENV.tdn || 0, U = SHU, M = MATS, t = ENV.time;
  const main = (S.string ? 1 : 0) * (1 - 0.6 * td), lamp = (S.lanterns ? 1 : 0) * (1 - 0.15 * td), neon = (S.barlamps ? 1 : 0), fl = 0.94 + 0.06 * Math.sin(t * 9.3) * Math.sin(t * 5.1 + 1);
  sunLight.intensity = 0; U.uSunCol.value.setRGB(0, 0, 0); U.uBounce.value.setRGB(0, 0, 0);
  hemi.color.setRGB(0.62, 0.55, 0.82); hemi.groundColor.setRGB(0.28, 0.22, 0.3); hemi.intensity = 0.16 + 0.3 * main + 0.1 * neon; U.uAmbCol.value.copy(hemi.color).multiplyScalar(hemi.intensity * 0.9);
  U.uLightOn.value.set(main * 0.9, lamp, 0, neon); HALO_GRP.value.set(main * 0.85, lamp * 1.05 * fl, 0, neon * 0.95);
  for (const P of PLIGHTS) P.L.intensity = P.mult * (P.grp === 0 ? main : P.grp === 1 ? lamp * fl : neon);
  const e = (k, v) => { if (M[k]) M[k].emissiveIntensity = v; };
  e('tbLedV', 2.2 * neon); e('tbLedP', 2.0 * neon); e('tbLedR', 1.8 * neon); e('tbLedB', 1.6 * Math.max(neon, 0.4)); e('tbNeon', 0.32 * neon * fl); e('tbSign', 1.1 * neon * fl);
  e('tbDown', 1.6 * main + 0.1); e('tbScreen', 0.55); e('tbDownC', 1.7 * main + 0.1); e('tbBulb', 2.4 * lamp * fl + 0.1); e('tbSaunaL', 1.8 * lamp + 0.1); e('tbStove', 1.6 + 1.6 * TB.loyly + 0.3 * Math.sin(t * 3.1));
  e('tbTubIn', 0.9 * (0.7 + 0.3 * main)); e('tbWater', 0.7 + 0.15 * Math.sin(t * 1.3)); e('tbOcc', 2.6);
  U.uGrOn.value = 1; U.uGrLift.value.set(0.004, 0.002, 0.008); U.uGrGain.value.set(1.02, 0.99, 1.03); U.uGrGam.value.set(1, 1, 1); U.uGrSat.value = 1.08; U.uGrCon.value = 1.06; if (U.uGradeN) U.uGradeN.value = 0;
  // the sauna's pine under its warm lamp saturates: a lower exposure and a little less colour while you're inside it
  const cp = camera.position, inN = tbRoom(cp.x, cp.z) === 'N' ? 1 : 0; TB.inN = TB.inN === undefined || QA_STATE.freeze ? inN : lerp(TB.inN, inN, Math.min(1, (dt || 0) * 2));
  U.uGrSat.value = lerp(1.08, 0.82, TB.inN);
  renderer.toneMappingExposure = 1.6 * (LOC.exposure || 1) * (1 - 0.1 * td) * lerp(1, 0.72, TB.inN); }
// ---------- taps ----------
function tbAction(act) {
  if (act === 'tbJets') { TB.jets = TB.jets > 0.5 ? 0 : 1; toast(TB.jets ? 'Jets on' : 'Jets off: the water settles'); return true; }
  if (act === 'tbLoyly') { TB.loyly = 1; tbHiss(1); toast('A ladle of water on the stones'); return true; }
  if (act === 'tbFilm') { TB.film++; toast('Next film'); return true; }
  return false; }
// ---------- sound: the vent hum, the bar's music (muffled through the walls), the tub, the showers, the stove, the steam, the film ----------
function tbRoom(x, z) { if (x < 6.4 && z < 5.0) return 'L'; if (x < 6.4) return 'M'; if (z > 7.6 && x < 11.6) return 'S'; if (z > 7.6 && x < 14.2) return 'T'; if (z > 7.6 && x < 17.1) return 'N'; if (x > 17.1) return 'C'; return 'H'; }
function tbSound(c, loop) {
  const src = (buf, type, hz, q, pos, ref) => { const f = c.createBiquadFilter(), g = c.createGain(); f.type = type; f.frequency.value = hz; f.Q.value = q; g.gain.value = 0; loop(buf).connect(f); f.connect(g);
    if (pos) { const p = sndPanner(pos[0], pos[1], pos[2], ref || 2.5); g.connect(p); p.connect(SND.amb); } else g.connect(SND.amb); return { g: g.gain, f: f.frequency }; };
  const T = TB.tub, sh = TB.showers || [];
  const A = TB.audio = { c, hum: src(SND.pink, 'lowpass', 140, 0.7), tub: src(SND.noise, 'bandpass', 700, 0.8, [T.x, 0.6, T.z], 2.2), tubLow: src(SND.pink, 'lowpass', 220, 0.7, [T.x, 0.4, T.z], 2.5),
    show: sh.map(([x, z]) => src(SND.noise, 'highpass', 1800, 0.6, [x, 1.2, z], 1.5)), stove: src(SND.pink, 'lowpass', 300, 0.7, [14.7, 0.8, 8.6], 1.2), film: src(SND.pink, 'bandpass', 520, 0.9, [3.05, 1.8, 11], 3),
    hiss: src(SND.noise, 'highpass', 3200, 0.5, [12.9, 1.4, 9.2], 1.6) };
  const mf = c.createBiquadFilter(); mf.type = 'lowpass'; mf.frequency.value = 2400; const mg = c.createGain(); mg.gain.value = 0.5; const mp = sndPanner(8.2, 1.8, 0.6, 4); mf.connect(mg); mg.connect(mp); mp.connect(SND.amb); A.music = { f: mf, g: mg, next: c.currentTime + 0.5, beat: 0 };
  A.nextRare = c.currentTime + 18; }
function tbSoundUpdate(t) { const A = TB.audio; if (!A) return; const cp = camera.position, r = tbRoom(cp.x, cp.z), k = 0.4;
  const inH = r === 'H' ? 1 : 0, set = (p, v) => p.setTargetAtTime(v, t, k);
  set(A.hum.g, 0.05); set(A.tub.g, (0.012 + 0.05 * TB.jets) * (r === 'H' ? 1 : 0.25)); set(A.tubLow.g, (0.03 + 0.07 * TB.jets) * (r === 'H' ? 1 : 0.3));
  for (const s of A.show) set(s.g, r === 'S' ? 0.05 : 0.012); set(A.stove.g, r === 'N' ? 0.035 + 0.05 * TB.loyly : 0.0); set(A.hiss.g, (r === 'T' ? 0.006 + 0.06 * TB.burst : 0.004 * TB.burst));
  set(A.film.g, r === 'M' ? 0.05 * (0.6 + 0.4 * Math.sin(t * 0.7) * Math.sin(t * 0.31)) : 0.006); set(A.film.f, 380 + 260 * Math.abs(Math.sin(t * 0.23)));
  set(A.music.f.frequency, r === 'H' ? 2600 : r === 'L' || r === 'C' ? 520 : 300); set(A.music.g.gain, r === 'H' ? 0.55 : r === 'T' || r === 'N' ? 0.22 : 0.34); }
// a loop at 122 bpm: kick on every beat, open hat on the off-beat, a bass line, a soft chord every bar
function tbBeat(c, out, at, b) { const kick = c.createOscillator(), kg = c.createGain(); kick.frequency.setValueAtTime(120, at); kick.frequency.exponentialRampToValueAtTime(46, at + 0.12); kg.gain.setValueAtTime(0.5, at); kg.gain.exponentialRampToValueAtTime(0.001, at + 0.32);
  kick.connect(kg); kg.connect(out); kick.start(at); kick.stop(at + 0.34); const sp = 60 / 122;
  { const h = c.createBufferSource(), hf = c.createBiquadFilter(), hg = c.createGain(); h.buffer = SND.noise; hf.type = 'highpass'; hf.frequency.value = 7000; hg.gain.setValueAtTime(0.07, at + sp / 2); hg.gain.exponentialRampToValueAtTime(0.001, at + sp / 2 + 0.09); h.connect(hf); hf.connect(hg); hg.connect(out); h.start(at + sp / 2, Math.random()); h.stop(at + sp / 2 + 0.1); }
  const roots = [41, 41, 44, 39], root = roots[Math.floor(b / 8) % 4], bn = c.createOscillator(), bf = c.createBiquadFilter(), bg = c.createGain(); bn.type = 'sawtooth'; bn.frequency.value = 440 * Math.pow(2, (root - 69) / 12); bf.type = 'lowpass'; bf.frequency.value = 300;
  bg.gain.setValueAtTime(0, at + sp / 2); bg.gain.linearRampToValueAtTime(0.14, at + sp / 2 + 0.01); bg.gain.exponentialRampToValueAtTime(0.001, at + sp * 0.95); bn.connect(bf); bf.connect(bg); bg.connect(out); bn.start(at + sp / 2); bn.stop(at + sp);
  if (b % 4 === 0) for (const iv of [12, 15, 19, 22]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (root + iv - 69) / 12); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.022, at + 0.3); g.gain.exponentialRampToValueAtTime(0.001, at + sp * 3.8); o.connect(g); g.connect(out); o.start(at); o.stop(at + sp * 4); } }
function tbHiss(v) { const A = TB.audio; if (!A) return; const c = A.c, t = c.currentTime, b = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = sndPanner(14.7, 0.9, 8.6, 1.4); b.buffer = SND.noise; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.6;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18 * v, t + 0.08); g.gain.exponentialRampToValueAtTime(0.001, t + 2.6); b.connect(f); f.connect(g); g.connect(p); p.connect(SND.amb); b.start(t, Math.random()); b.stop(t + 2.7); }
function tbClang(x, z, v) { const A = TB.audio; if (!A) return; const c = A.c, t = c.currentTime + 0.02, p = sndPanner(x, 1.2, z, 2); p.connect(SND.amb);
  for (const [f, d] of [[310, 0.5], [523, 0.35], [811, 0.25]]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(v * 0.05, t); g.gain.exponentialRampToValueAtTime(0.0005, t + d); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; o.connect(lp); lp.connect(g); g.connect(p); o.start(t); o.stop(t + d); } }
function tbSoundTick(t) { const A = TB.audio; if (!A) return; const M = A.music, sp = 60 / 122;
  while (M.next < t + 0.35) { tbBeat(A.c, M.f, M.next, M.beat); M.next += sp; M.beat++; }
  if (t > A.nextRare) { const r = Math.random(), cp = camera.position, room = tbRoom(cp.x, cp.z);
    if (r < 0.3) tbClang(1 + Math.random() * 5, Math.random() < 0.5 ? 0.6 : 4.3, room === 'L' ? 1 : 0.3);   // a locker door
    else if (r < 0.55) { TB.burst = 1; }                                                                        // the steam generator kicks in
    else if (r < 0.75) { const d = SND.amb; for (let k = 0; k < 6; k++) kitTick(A.c, d, t + k * 0.42 + Math.random() * 0.05, k % 2, 0.02); }   // flip-flops past the door
    else { kitTick(A.c, SND.amb, t, 1, 0.03); kitTick(A.c, SND.amb, t + 0.07, 0, 0.02); }                      // ice in a glass at the bar
    A.nextRare = t + 20 + Math.random() * 40; } }
// ---------- viewpoints and walking ----------
function tbSpots() { return [
  { id: 'tb-hall', name: 'The hall', cap: 'Violet steel, the red steps up to the jacuzzi and the bar under its neon.', p: [7.6, 6.4], look: [14, 1.0, 2.0] },
  { id: 'tb-tub', name: 'In the jacuzzi', cap: 'Up to your shoulders in warm water, looking across it to the steps and the bar. Tap the water for the jets.', p: [15.25, 2.75], y: 1.0, look: [8, 0.7, 2.2], seat: true, walk: [12.4, 4.7] },
  { id: 'tb-bar', name: 'At the bar', cap: 'A stool at the bar, the neon behind the bottles and the music close by.', p: [8.2, 1.95], y: 1.5, look: [8.2, 1.65, 0], seat: true, walk: [8.2, 2.55] },
  { id: 'tb-showers', name: 'The showers', cap: 'Four open stalls in beige mosaic; two are running.', p: [8.6, 7.95], look: [9.4, 1.2, 10.4] },
  { id: 'tb-steam', name: 'The steam room', cap: 'Dark mosaic and thick steam. It surges every so often.', p: [12.65, 10.02], y: 1.2, look: [12.5, 1.15, 7.7], seat: true, walk: [12.6, 9.3] },
  { id: 'tb-sauna', name: 'The sauna', cap: 'The top bench, about 90 degrees. Tap the stove to throw water on the stones.', p: [15.6, 10.08], y: 1.7, look: [14.7, 0.95, 8.3], seat: true, walk: [15.3, 8.6] },
  { id: 'tb-cabin', name: 'A rest cabin', cap: 'Riveted steel, a black leather mattress, a folded towel and the cage lamp.', p: [20.85, 5.2], look: [20.15, 0.55, 3.0] },
  { id: 'tb-cinema', name: 'The cinema', cap: 'A recliner in the back row. Tap the screen for another film.', p: [3.05, 6.78], y: 1.62, look: [3.05, 1.3, 11.3], seat: true, walk: [5.65, 7.9] },
  { id: 'tb-lockers', name: 'The locker room', cap: 'Under the old stone vault: the lockers, the oak bench and a pendant lamp.', p: [3.0, 2.48], y: 1.2, look: [3.0, 1.15, 0], seat: true, walk: [3.0, 1.55] },
  { id: 'tb-stair', name: 'The way in', cap: 'The stair down from Rua do Trombeta.', p: [1.0, 2.45], look: [-4, 2.3, 2.45] }]; }
function tbSurfY(x, z) { const P = TB.plat, St = TB.steps; if (x >= P.x0 && x <= P.x1 && z >= P.z0 && z <= P.z1) return P.y;
  if (x >= St.x0 && x < P.x0 && z >= St.z0 && z <= St.z1) return (Math.floor((x - St.x0) / 0.3) + 1) * 0.15; return 0; }
function tbWalk(x, z) { const R = (x0, x1, z0, z1) => x > x0 && x < x1 && z > z0 && z < z1;
  if (R(0.2, 6.1, 0.65, 4.25) || R(6.0, 6.8, 1.95, 2.85)) return true;                                           // lockers and their door
  if (R(6.7, 16.8, 0.2, 7.3) || R(11.05, 16.9, 0.15, 5.12)) return true;                                          // hall, platform
  if (R(7.3, 8.2, 7.2, 7.95) || R(6.7, 11.3, 7.9, 10.2)) return true;                                             // showers
  if (R(12.3, 12.9, 7.2, 7.95) || R(11.9, 13.9, 7.9, 9.6)) return true;                                           // steam
  if (R(15.1, 15.7, 7.2, 7.95) || R(14.5, 16.8, 7.9, 9.05)) return true;                                          // sauna
  if (R(16.7, 17.5, 5.75, 6.45) || R(17.4, 23.4, 5.7, 6.5)) return true;                                          // corridor
  for (const a of TB.cab.n) { if (R(a + 1.05, a + 1.7, 5.1, 5.75) || R(a + 1.05, a + 1.7, 6.45, 7.1)) return true; if (R(a + 0.2, a + 1.75, 2.7, 5.1) || R(a + 0.2, a + 1.75, 7.1, 9.5)) return true; }
  if (R(6.0, 6.8, 5.75, 6.45) || R(5.35, 6.1, 5.3, 11.1) || R(0.2, 6.1, 9.75, 11.1)) return true;                   // cinema
  return false; }
function tbPlan() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  const R = (x0, z0, x1, z1, c) => { const [a, b] = T(x0, z0); g.fillStyle = c; g.fillRect(a, b, (x1 - x0) * PLAN.ppm, (z1 - z0) * PLAN.ppm); };
  g.fillStyle = '#141218'; g.fillRect(0, 0, W, H); R(0, 0, 6.3, 4.9, '#4a4650'); R(6.5, 0, 17, 7.5, '#4c3f63'); R(11, 0, 17, 5.2, '#6a6070'); R(9.8, 1, 11, 4.4, '#a02828');
  R(6.5, 7.7, 11.5, 10.4, '#b8ae9e'); R(11.7, 7.7, 14.1, 10.4, '#3a3e46'); R(14.3, 7.7, 17, 10.4, '#c98a4a'); R(17.2, 5.5, 23.6, 6.7, '#3a3040'); R(0, 5.1, 6.3, 11.3, '#1c2236');
  for (const a of TB.cab.n) { R(a, 2.5, a + 1.9, 5.3, '#5a4248'); R(a, 6.9, a + 1.9, 9.7, '#5a4248'); }
  const [cx, cz] = T(TB.tub.x, TB.tub.z); g.fillStyle = '#3ab8d8'; g.beginPath(); g.arc(cx, cz, TB.tub.ro * PLAN.ppm, 0, TAU); g.fill(); PLAN.img = cv; return cv; }
function tbStart() { camera.far = 200; camera.updateProjectionMatrix(); setMode('walk'); const s = tbSpots()[0]; WALK.x = s.p[0]; WALK.z = s.p[1]; WALK.y = 1.6; [WALK.yaw, WALK.pitch] = yawPitchOf(poseOf(s).q); WALK.seat = null; TOUR.i = 0;
  if (!SCENV.QA) { sitAt(tbSpots().find(p => p.id === 'tb-tub')); ENV.sunset = null; ENV.hour = 21.0; ENV.rate = 0; if (typeof uiTime === 'function') uiTime(); } }
defineLoc({
  id: 'trombeta', name: 'Trombeta Bath, Lisbon', short: 'A steel-and-mosaic bath house under Bairro Alto', brand: 'Trombeta Bath', title: 'Trombeta Bath · Bairro Alto, Lisbon',
  blurb: 'Down a red steel stair off Rua do Trombeta: a round steel jacuzzi on its platform, violet light on riveted walls, a pine sauna, a dark mosaic steam room, rest cabins and a little cinema, with the bar’s music through the walls.',
  lat: 38.7125, lon: -9.1445, tz: 0, bearing: 0, doy: 350, startHour: 21.0, morningHour: 16.0, weather: 'clear', exposure: 1.0, starK: 0,
  autoAO: { str: 0.4, r: 0.2 },
  site: { x0: -5.5, z0: -0.5, x1: 24, z1: 12 }, nav: { x0: -0.5, z0: -0.5, res: 0.1, nx: 245, nz: 125, R: 0.2 }, plan: { x0: -5.5, z0: -0.8, x1: 24.2, z1: 12 },
  spotIds: ['tb-hall', 'tb-tub', 'tb-bar', 'tb-showers', 'tb-steam', 'tb-sauna', 'tb-cabin', 'tb-cinema', 'tb-lockers', 'tb-stair'],
  turnDown: { el0: -58, el1: -68, msg: 'Late session: the ceiling lights down, the neon and the lamps glowing' },
  surfaceY: (x, z) => tbSurfY(x, z), walkable: (x, z) => tbWalk(x, z),
  stages: [['Unpacking the steel and the tiles', 6, () => tbTexLoad()],
    ['Mixing the finishes', 6, () => { genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); tbCanvases(); tbMats(); sunLight.castShadow = false; }],
    ['Riveting the walls', 10, () => { tbShell(); }],
    ['Filling the jacuzzi', 8, () => { tbFurnish(); tbLife(); }]],
  afterMerge: () => { SCENV.ok = true; SCENV.key = ''; TB.ready = true; }, update: dt => tbUpdate(dt), spots: () => tbSpots(), tourDwell: 14,
  seats: () => [{ id: 'main', label: 'The jacuzzi', spot: 'tb-tub' }, { id: 'sauna', label: 'The sauna', spot: 'tb-sauna' }, { id: 'cinema', label: 'The cinema', spot: 'tb-cinema' }],
  start: tbStart,
  walkHint: 'Drag to look and tap the floor to walk. Tap the jacuzzi for the jets, the sauna stove for steam, the cinema screen for another film.',
  groupNames: { string: 'Ceiling lights', lanterns: 'Lamps', barlamps: 'Neon' }, sunsetLede: 'Late in the evening the ceiling lights go down and the neon takes over.', music: 'none', ambience: 'city', quiet: true,
  soundInit: (c, loop) => tbSound(c, loop), soundUpdate: t => tbSoundUpdate(t), soundTick: t => tbSoundTick(t), action: act => tbAction(act),
  plights: [['tbJac', 6.2, 0, 1.5, 0xc898ff], ['tbLock', 3.8, 1, 1.7, 0xffc48a], ['tbShower', 2.9, 0, 0.9, 0xe8f0ff], ['tbSauna', 3.2, 1, 0.45, 0xffd8b0], ['tbCabin', 2.6, 1, 1.3, 0xffb878], ['tbCine', 4.2, 0, 1.0, 0x7a98ff]],
  envPost: (el, sd, dt) => tbEnvPost(el, sd, dt), qaKeys: [['tub', [11.6, 4.6]], ['bar', [8.2, 2.55]], ['sauna', [15.3, 8.6]], ['cinema', [5.65, 7.9]]], qaWalk: [7.6, 6.4],
  rainCover: () => [-6, -1, 24, 12, 2.4], planImage: () => tbPlan(), recenterYaw: -1.2, barAlways: true, lightsEl: 90, sceneEnv: true, sceneEnvY: 1.5, sceneEnvX: 9.5, sceneEnvZ: 4.5, shadowR: 6,
  timeChips: [['now', 'As it is'], ['eve', 'Evening'], ['late', 'Late session']], timeMap: { eve: 21.0, late: 1.0 }, xrTimes: () => [['Evening', 21.0], ['Late session', 1.0]], duskRange: [21.0, 23.9], duskLabel: 'Into the late session'
});
