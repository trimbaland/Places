// ===================== 18 UNFOLD: A PLACE THAT CHANGES WHILE YOU SIT THERE =====================
// A place gives a list of beats (a passing shower, a boat with music, the lamps coming on), each tied to an hour of its own evening. The
// clock is the story: "Let it unfold" runs it (LOC.unfold's rate, about 15 minutes from arrival to the last beat), "Hold the time" stops
// it, picking an hour lands in the right part of the story, and "What happens next" runs the clock on to just before the next beat.
//   LOCS.<id>.unfold = () => unfoldBuild({ rate, end, intro, beats: [...] })       from a module of the place, after its defineLoc
//   a beat: { id, name, h (hour), vary (hours either way, new on every visit), dur (real seconds), odds (0..1, default 1),
//     start(b), run(u, dt, b) every frame while it lasts (u = seconds in), stop(b),
//     keep(on, b): something that stays afterwards (called with true when the beat has passed, false when the clock goes back before it),
//     unseen: [x, y, z] or () => it: the beat waits until you aren't looking there (things change behind your back), wx: true = weather,
//     long: true: goes on when somebody skips ahead (a ship crossing the view),
//     cues: [[u, t => sound], ...], each played once if the sound is on }
// Rules: build every mesh here at load (warmUp compiles what is hidden, so nothing compiles mid-session), hide it with .visible, never add
// lights, and keep a beat's look a function of u so that a render can show any moment of it: UNF.force(id, u).
const UNF = { C: null, beats: [], last: null, skip: null, mains: 1, wxOff: false, late: null, U: { uUnfOn: { value: 1 }, uUnfH: { value: 12 } } };
function unfoldInit() { UNF.C = UNF.last = UNF.skip = UNF.forced = null; UNF.beats = []; UNF.mains = 1; UNF.wxOff = false; UNF.at = {}; UNF.told = 0; for (const id of ['unfHead', 'unfRow']) { const e = document.getElementById(id); if (e) e.remove(); }
  if (LOC.unfold) { try { LOC.unfold(); } catch (e) { console.error('unfold', e); } } }
function unfoldBuild(C) {
  UNF.C = C; UNF.last = null; UNF.skip = null; UNF.mains = 1; UNF.wxOff = false;
  UNF.beats = C.beats.map(b => Object.assign(b, { at: b.h + (QA ? 0 : (Math.random() * 2 - 1) * (b.vary || 0)), on: false, done: false, u: 0, cue: 0, out: !QA && b.odds !== undefined && Math.random() > b.odds })).sort((a, b) => a.at - b.at);
  for (const b of UNF.beats) if (b.keep) b.keep(false, b);
  unfoldUI(); }
const unfHour = () => { const h0 = UNF.C.from || 6; return ENV.hour < h0 - 1 ? ENV.hour + 24 : ENV.hour; };
function unfNext() { const h = unfHour(); return UNF.C && UNF.beats.find(b => !b.on && !b.done && !b.out && b.at > h - 0.001 && !(b.wx && UNF.wxOff)); }
// after the clock has been moved by hand: what has passed is over, what is ahead can come again
function unfSeat(h) { for (const b of UNF.beats) { if (b.on) { b.on = false; if (b.stop) b.stop(b); } const past = b.at < h - 0.02; if (past !== b.done && b.keep) b.keep(past, b); b.done = past; } }
// one place for all the notes of a beat's music (a panner each would cost a head-model convolution per note); let go when the next beat starts
function unfAt(k, make) { const P = UNF.at = UNF.at || {}; if (!P[k] || P[k].context !== SND.ctx) P[k] = make(); return P[k]; }
function unfBegin(b) { if (b.cues && UNF.at) { for (const k in UNF.at) if (k.split(':')[0] !== b.id) { try { UNF.at[k].disconnect(); } catch (e) {} delete UNF.at[k]; } } b.on = true; b.u = 0; b.cue = 0; if (b.start) b.start(b); }
function unfRun(b, dt) { b.u += dt; if (b.run) b.run(b.u, dt, b);
  const c = SND.ctx; while (b.cues && b.cue < b.cues.length && b.u >= b.cues[b.cue][0]) { const q = b.cues[b.cue++]; if (SND.on && SND.ready && c && b.u - q[0] < 1.5) { try { q[1](c.currentTime + 0.05); } catch (e) { console.warn('unfold sound', e); } } }
  if (b.u >= b.dur) { b.on = false; b.done = true; if (b.stop) b.stop(b); if (b.keep) b.keep(true, b); } }
const _unV = new THREE.Vector3(), _unF = new THREE.Vector3();
function unfSeen(p) { _unV.set(p[0], p[1], p[2]).sub(camera.position); const d = _unV.length() || 1; camera.getWorldDirection(_unF); return _unV.dot(_unF) / d > 0.35; }   // within about 70 degrees of where you look
UNF.force = (id, u) => { const b = UNF.beats.find(x => x.id === id); if (!b) return null; if (!b.on) unfBegin(b); UNF.forced = b; b.u = u; if (b.run) b.run(u, 0, b); return b.name; };
function unfoldTick(dt) {
  const C = UNF.C; if (!C) return; const U = UNF.U; U.uUnfOn.value = sstep(3, -5, ENV.el); U.uUnfH.value = ENV.hour < 6 ? ENV.hour + 24 : ENV.hour;
  if (QA_STATE.freeze) { if (UNF.forced && UNF.forced.run) UNF.forced.run(UNF.forced.u, 0, UNF.forced); return; }
  // "What happens next": the hours run on, easing in and out, to a moment before the next beat
  const K = UNF.skip; if (K) { K.t += dt; const k = Math.min(1, K.t / K.dur); ENV.sunset = null; ENV.rate = C.rate; ENV.hour = (K.h0 + (K.h1 - K.h0) * k * k * (3 - 2 * k)) % 24; if (k >= 1) UNF.skip = null; uiTime(true); UNF.last = unfHour(); return; }
  const h = unfHour(); if (UNF.last === null) UNF.last = h; const d = h - UNF.last; UNF.last = h;
  if (d < -0.0005 || d > 0.03) unfSeat(h);
  if (C.end && h >= C.end && !ENV.sunset && ENV.rate > 0) ENV.rate = 0;
  for (const b of UNF.beats) { if (b.on) unfRun(b, dt); else if (!b.done && !b.out && h >= b.at) { if (b.wx && UNF.wxOff) { b.done = true; continue; } const p = typeof b.unseen === 'function' ? b.unseen() : b.unseen; if (!p || !unfSeen(p) || h > b.at + 0.6) unfBegin(b); } }
  if (typeof XUI !== 'undefined' && UNF.lab !== unfLabel()) { UNF.lab = unfLabel(); unfChips(); }
  if (!UNF.told && !QA && C.intro) { UNF.told = performance.now() + 5000; } else if (UNF.told > 0 && performance.now() > UNF.told) { UNF.told = -1; toast(C.intro); } }
// after LOC.envPost: a beat may change the light or the air
function unfoldLight(dt) { if (!UNF.C) return; for (const b of UNF.beats) if (b.on && b.light) b.light(b.u, b); if (UNF.C.light) UNF.C.light(); }
function unfoldGo() { if (!UNF.C) return; const b = unfNext(); if (UNF.skip) return; if (!b) { toast('That was the last of it. Pick an earlier hour to see it again'); return; }
  const h0 = unfHour(), h1 = Math.max(h0, b.at - 2.5 * UNF.C.rate); for (const q of UNF.beats) if (q.on && !q.keep && !q.long) q.u = Math.max(q.u, q.dur - 6);   // what is under way ends gently
  UNF.skip = { t: 0, h0, h1, dur: clamp((h1 - h0) * 5, 0.6, 7) }; toast(b.name); }
function unfoldFlow(on) { ENV.sunset = null; ENV.sunMode = null; ENV.rate = on ? UNF.C.rate : 0; if (UNF.skip && !on) UNF.skip = null; unfChips(); uiTime(); }
const unfLabel = () => (ENV.rate > 0 && !ENV.sunset ? 1 : 0) + (unfNext() ? 2 : 0);
function unfChips() { const g = id => document.getElementById(id), a = g('unfFlow'), n = g('unfNext'); if (a) a.textContent = ENV.rate > 0 ? 'Hold the time' : 'Let it unfold'; if (n) n.disabled = !unfNext(); if (typeof XUI !== 'undefined') XUI.dirty = true; }
function unfoldUI() { const sh = document.getElementById('sheetTime'); if (!sh) return; let r = document.getElementById('unfRow');
  if (!r) { const h = document.createElement('h3'); h.id = 'unfHead'; h.textContent = 'Sit and watch'; r = document.createElement('div'); r.id = 'unfRow'; r.className = 'rowline'; r.innerHTML = '<button class="btn" id="unfFlow"></button><button class="btn" id="unfNext">What happens next</button>'; const sl = document.getElementById('tSlider'); sl.after(h); h.after(r);
    document.getElementById('unfFlow').onclick = () => unfoldFlow(!(ENV.rate > 0)); document.getElementById('unfNext').onclick = () => { closeSheets(); unfoldGo(); }; }
  unfChips(); }
// ---------- help for beats ----------
const unfK = (u, a, b, c, d) => sstep(a, b, u) * (1 - (c === undefined ? 0 : sstep(c, d, u)));   // up over a..b, down over c..d
// windows that light one by one and go dark one by one late: every pane of a merged mesh gets its own number (aUnf), so no window is cut in two
function unfStagger(mesh, late) { if (!mesh || !mesh.geometry || mesh.geometry.attributes.aUnf) return; const g = mesh.geometry, p = g.attributes.position, N = p.count, par = new Int32Array(N), key = new Map();
  for (let i = 0; i < N; i++) par[i] = i; const f = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }, un = (a, b) => { a = f(a); b = f(b); if (a !== b) par[b] = a; };
  for (let i = 0; i < N; i++) { const k = Math.round(p.getX(i) * 100) + ',' + Math.round(p.getY(i) * 100) + ',' + Math.round(p.getZ(i) * 100); if (key.has(k)) un(key.get(k), i); else key.set(k, i); }
  const ix = g.index ? g.index.array : null, M = ix ? ix.length : N; for (let i = 0; i < M; i += 3) { const a = ix ? ix[i] : i, b = ix ? ix[i + 1] : i + 1, c = ix ? ix[i + 2] : i + 2; un(a, b); un(a, c); }
  const a = new Float32Array(N); for (let i = 0; i < N; i++) { const s = Math.sin((f(i) + 1) * 12.9898) * 43758.5453; a[i] = s - Math.floor(s); } g.setAttribute('aUnf', new THREE.BufferAttribute(a, 1));
  const m = mesh.material; if (m.userData.unf) return; m.userData.unf = true; const o = m.onBeforeCompile, ck = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = sh => { o(sh); Object.assign(sh.uniforms, UNF.U); sh.vertexShader = 'attribute float aUnf; varying float vUnf;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvUnf = aUnf;');
    sh.fragmentShader = 'varying float vUnf; uniform float uUnfOn, uUnfH;\n' + sh.fragmentShader.replace('#include <lights_physical_fragment>', `totalEmissiveRadiance *= smoothstep(0.7 * vUnf, 0.7 * vUnf + 0.12, uUnfOn) * (1.0 - smoothstep(0.0, 0.04, uUnfH - ${(late || 21.4).toFixed(2)} - 3.4 * fract(vUnf * 7.31)));\n#include <lights_physical_fragment>`); };
  m.customProgramCacheKey = () => ck() + 'uf'; m.needsUpdate = true; }
// a song or a tune as one breath: notes [midi or 0, beats] played by fn(midi, t, seconds); returns its length in seconds
function unfTune(notes, t, beat, fn) { let q = t; for (const [m, d, x] of notes) { if (m) for (const n of [].concat(m)) fn(n, q, d * beat, x); q += d * beat; } return q - t; }
// a piano heard through a window: a few partials, a soft hammer, the top dying first
function unfPiano(c, out, m, t, d, v) { const f0 = 440 * Math.pow(2, (m - 69) / 12), g = c.createGain(), L = clamp(5.2 - (m - 40) * 0.055, 1.6, 5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.setTargetAtTime(v * 0.45, t + 0.02, 0.25); g.gain.setTargetAtTime(0.0001, t + Math.min(d + 0.25, L), 0.28); g.connect(out);
  [[1, 1, 1], [2.003, 0.42, 0.6], [3.01, 0.2, 0.4], [4.03, 0.09, 0.25]].forEach(([k, a, q]) => { const o = c.createOscillator(), e = c.createGain(); o.frequency.value = f0 * k; e.gain.setValueAtTime(a, t); e.gain.setTargetAtTime(0.0001, t + 0.03, L * 0.4 * q); o.connect(e); e.connect(g); o.start(t); o.stop(t + Math.min(d + 1.6, L + 1.4)); }); }
// people clapping: grains of filtered noise, thick at first and thinning out
function unfApplause(c, out, t, dur, v, n) { for (let i = 0; i < (n || 160); i++) { const u = Math.pow(Math.random(), 1.35) * dur, b = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); b.buffer = SND.noise; f.type = 'bandpass'; f.frequency.value = rnd(900, 2200); f.Q.value = 1.2; env(g, t + u, 0.002, v * rnd(0.3, 1), 0.05); b.connect(f); f.connect(g); g.connect(out); b.start(t + u, rnd(0, 3), 0.08); } }
// a flock that goes up from a roost, wheels and settles again: one instanced mesh, a function of u (seconds) alone. o: { n, c: [x, y, z] the
// middle of the wheel, r, h (its half height), size, color, from: [[x, y, z], ...] roosts, dur }
function unfFlock(o) { const R = mulberry32(o.seed || 41), N = o.n, m = new THREE.InstancedMesh(birdGeo('gull'), birdMat(o.name, o.color || 0x3a3c40, 17, 0.42), N), D = [], O = new THREE.Object3D(), A = new THREE.Vector3(), B = new THREE.Vector3();
  for (let i = 0; i < N; i++) D.push({ a: R() * 0.9, r: 0.55 + 0.6 * R(), w: 0.5 + 0.12 * R(), y: R() * 2 - 1, d: R() * 1.6, f: o.from[Math.floor(R() * o.from.length)], j: [R() * 2 - 1, R() * 2 - 1, R() * 2 - 1], s: 0.8 + 0.4 * R() });
  m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.visible = false; m.userData.noEnv = true; scene.add(m);
  const at = (b, u, V) => { const k = unfK(u, b.d, b.d + 6, o.dur - 9 - b.d, o.dur - 1 - b.d), a = b.a + u * b.w + 0.5 * Math.sin(u * 0.13 + b.a), rr = o.r * b.r * (1 + 0.28 * Math.sin(u * 0.31 + b.a * 3)); V.set(o.c[0] + Math.cos(a) * rr, o.c[1] + o.h * (b.y * 0.5 + 0.7 * Math.sin(a * 0.5 + 1)), o.c[2] + Math.sin(a) * rr * 0.75);
    V.x = lerp(b.f[0] + b.j[0] * 2.5, V.x, k); V.y = lerp(b.f[1], V.y, k); V.z = lerp(b.f[2] + b.j[2] * 2.5, V.z, k); return k; };
  return { m, set(u) { const on = u > 0 && u < o.dur; m.visible = on; if (!on) return; D.forEach((b, i) => { const k = at(b, u, A); at(b, u + 0.25, B); O.position.copy(A); O.up.set(0, 1, 0); O.lookAt(A.x * 2 - B.x, A.y * 2 - B.y, A.z * 2 - B.z); O.rotateZ(-0.35 * k); O.scale.setScalar(k < 0.02 ? 0.0001 : (o.size || 1) * b.s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.instanceMatrix.needsUpdate = true; } }; }
// small lamps with a glow (the engine's halo look) on something that moves: list of [x, y, z, size, [r, g, b]]; returns { m, k } with k.value 0..1
function unfHalos(list, parent) { const n = list.length, g = new THREE.BufferGeometry(), F = (k, f) => { const a = new Float32Array(n * k); list.forEach((q, i) => a.set(f(q), i * k)); return new THREE.BufferAttribute(a, k); }, U = { value: new THREE.Vector4() };
  g.setAttribute('position', F(3, q => q.slice(0, 3))); g.setAttribute('aSize', F(1, q => [q[3]])); g.setAttribute('aCol', F(3, q => q[4])); g.setAttribute('aGrp', F(1, () => [0])); g.setAttribute('aWind', F(2, () => [0, 0])); g.setAttribute('aPhase', F(1, () => [0]));
  const m = new THREE.Points(g, haloMaterial(U)); m.frustumCulled = false; m.renderOrder = 5; (parent || scene).add(m); return { m, set k(v) { U.value.set(v, 0, 0, 0); m.visible = v > 0.003; } }; }
// a builder that puts everything it is given through one more matrix (three boats side by side in one mesh)
const unfInto = (B, M) => ({ add: (g, m, X, o) => B.add(g, m, X ? M.clone().multiply(X) : M, o) });
// a shooting star: set(k, a, b) with a and b directions [x, y, z] and k 0..1 along the way; hills and houses hide it
function unfMeteor() { const g = new THREE.BufferGeometry(), P = [], ix = []; for (let i = 0; i <= 8; i++) P.push(i / 8, -1, 0, i / 8, 1, 0); for (let i = 0; i < 8; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix);
  const U = { uH: { value: new THREE.Vector3(0, 1, 0) }, uTl: { value: new THREE.Vector3(0, 1, 0.1) }, uK: { value: 0 } }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: 'uniform vec3 uH, uTl; varying vec2 vQ; void main(){ vQ = vec2(position.x, position.y); vec3 d = normalize(mix(uH, uTl, position.x)), s = normalize(cross(uH, uTl)); gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + d * 9000.0 + s * position.y * 17.0 * (1.0 - 0.75 * position.x), 1.0); }',
    fragmentShader: 'uniform float uK; varying vec2 vQ; void main(){ float a = exp(-3.2 * vQ.x) * (1.0 - vQ.y * vQ.y); gl_FragColor = vec4(vec3(0.86, 0.93, 1.0) * a * uK, 1.0); }' })); m.frustumCulled = false; m.renderOrder = 4; m.visible = false; m.userData.noEnv = true; scene.add(m);
  return { m, set(k, a, b) { m.visible = k > 0 && k < 1; if (!m.visible) return; const A = new THREE.Vector3(...a).normalize(), B = new THREE.Vector3(...b).normalize(); U.uH.value.copy(A).lerp(B, k).normalize(); U.uTl.value.copy(A).lerp(B, Math.max(0, k - 0.45)).normalize(); if (k < 0.02) U.uTl.value.copy(A).lerp(B, -0.01); U.uK.value = 1.5 * sstep(0, 0.2, k) * (1 - sstep(0.6, 1, k)); } }; }
// several in one beat: list of [start second, seconds, from [az, el] degrees off -z, to [az, el]]
function unfMeteors(list) { const M = unfMeteor(), D = ([a, e]) => [Math.sin(a * DEG) * Math.cos(e * DEG), Math.sin(e * DEG), -Math.cos(a * DEG) * Math.cos(e * DEG)]; return u => { const q = u < 0 ? null : list.find(q => u > q[0] && u < q[0] + q[1]); if (q) M.set((u - q[0]) / q[1], D(q[2]), D(q[3])); else M.set(-1); }; }
// brass far off (a band on a square, an alphorn): a filtered saw whose top opens with the breath
function unfBrass(c, out, m, t, d, v, br) { const f0 = 440 * Math.pow(2, (m - 69) / 12), g = c.createGain(), lp = c.createBiquadFilter(), a = Math.min(0.09, d * 0.3); lp.type = 'lowpass'; lp.Q.value = 0.5; lp.frequency.setValueAtTime(f0 * 1.2, t); lp.frequency.linearRampToValueAtTime(f0 * (br || 4), t + a * 1.6); lp.frequency.setTargetAtTime(f0 * 2.2, t + a * 2, d * 0.5);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(v * 0.75, t + a, 0.3); g.gain.setTargetAtTime(0, t + d - 0.06, 0.05); lp.connect(g); g.connect(out);
  for (const k of [-3, 4]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * 0.985, t); o.frequency.linearRampToValueAtTime(f0 * Math.pow(2, k / 1200), t + 0.07); o.connect(lp); o.start(t); o.stop(t + d + 0.35); } }
