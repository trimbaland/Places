// ===================== 18 ECHO: SOUND ALL ROUND YOU, AND EACH ROOM'S OWN ECHO (v124) =====================
// Surround: every sound that has a place in the scene goes through sndPanner (11). With surround on, that panner uses the browser's head model (HRTF), so
// above, below and behind can be told apart, not only left and right. It is made for ears (the headset's own speakers sit at them, or headphones); over a phone's
// speakers it only dulls the sound, so 'auto' (the default) means: on in the headset and in phone VR, off on the flat page. Remembered as places-surround.
// Echo: ECHO gives each place its spaces, first match wins: [kind, x0, x1, z0, z1, y0, y1, k] (metres, tested at the eye; y and k optional) and at the end a bare
// kind for everywhere else ('open' = none). The whole mix is sent to it after the place's own muffling, so what a wall dulls also echoes dull. An echo is made
// (not recorded): first reflections off the walls, then a tail that loses its treble first. Two slots crossfade when you change room; the echoes of a place are
// made one at a time in the quiet after its sound starts. window.__noEcho = 1, window.__surround = true/false: for tests.
// kinds: size of the space [w, d, h] m, rt = seconds to fade by 60 dB, hf = the treble's share of that, wet = echo's strength against the direct sound,
// open = no ceiling, late = far slaps [seconds, gain, side -1..1] (hills, a square's far side), pre = seconds before the tail
const ECHO_K = {
  soft: { size: [6, 5, 2.9], rt: 0.38, hf: 0.55, wet: 0.2 },          // carpet, curtains, upholstery
  timber: { size: [7, 6, 4], rt: 0.55, hf: 0.6, wet: 0.24 },          // boards and beams
  salon: { size: [8, 7, 4.5], rt: 0.95, hf: 0.6, wet: 0.28 },         // plaster, parquet, silk
  hall: { size: [11, 12, 7.8], rt: 1.35, hf: 0.5, wet: 0.32 },        // the two-storey library
  gallery: { size: [73, 10.5, 12.3], rt: 2.3, hf: 0.45, wet: 0.2, pre: 0.02 },   // the Hall of Mirrors (its small sounds have an echo of their own too)
  court: { size: [7.2, 7.2, 8.4], rt: 1.25, hf: 0.7, wet: 0.36 },     // a tiled court under a roof
  cave: { size: [4.9, 4, 3], rt: 0.85, hf: 0.5, wet: 0.34 },          // whitewashed rock
  tile: { size: [3, 3, 2.7], rt: 1.0, hf: 0.8, wet: 0.36 },           // bathrooms
  steam: { size: [2.6, 3, 2.5], rt: 1.5, hf: 0.4, wet: 0.42 },        // wet tiles and thick air
  cabin: { size: [2.4, 2.4, 2.2], rt: 0.2, hf: 0.5, wet: 0.2 },       // a pine sauna, a sofa in a cupboard
  car: { size: [19, 2.8, 2.7], rt: 0.32, hf: 0.5, wet: 0.24 },        // the dining car
  glass: { size: [7.4, 11.2, 4.4], rt: 0.95, hf: 0.65, wet: 0.27 },   // the Palm Court: glass and tiles, softened by leaves
  club: { size: [12, 13, 6.4], rt: 0.7, hf: 0.45, wet: 0.24 },        // velvet and smoke
  vault: { size: [8.4, 20, 5.6], rt: 1.25, hf: 0.5, wet: 0.08 },      // the gym's arch: its own echo (kgSound) does most of the work
  porch: { size: [6, 4, 3], rt: 0.3, hf: 0.6, wet: 0.16, open: 1 },   // a veranda, a loggia: a roof and a wall or two
  street: { size: [9, 60, 14], rt: 0.7, hf: 0.55, wet: 0.17, open: 1, late: [[0.085, 0.3, -0.6], [0.14, 0.2, 0.7], [0.23, 0.12, -0.3]] },
  square: { size: [60, 80, 18], rt: 1.1, hf: 0.45, wet: 0.13, open: 1, pre: 0.09, late: [[0.24, 0.34, -0.8], [0.37, 0.26, 0.7], [0.52, 0.15, 0.1]] },
  terrace: { size: [10, 8, 4], rt: 0.25, hf: 0.6, wet: 0.1, open: 1 },   // one wall behind you
  canal: { size: [55, 90, 18], rt: 1.3, hf: 0.5, wet: 0.15, open: 1, pre: 0.06, late: [[0.33, 0.36, -0.2], [0.47, 0.2, 0.6], [0.7, 0.1, -0.7]] },
  hills: { size: [40, 40, 9], rt: 1.7, hf: 0.3, wet: 0.11, open: 1, pre: 0.35, late: [[0.62, 0.42, -0.8], [1.05, 0.3, 0.85], [1.6, 0.16, -0.2]] },   // a bell comes back off the mountains
  high: { size: [30, 30, 20], rt: 0.9, hf: 0.35, wet: 0.08, open: 1, pre: 0.12, late: [[0.3, 0.4, 0.7], [0.46, 0.24, -0.8]] }   // above a city: the towers answer
};
const ECHO = {
  paraty: [['porch', -5.1, 5, -4.8, 5, 0, 7], 'open'], paris: ['street'], orient: ['car'], bangkok: ['street'], capri: ['terrace'], country: ['soft'], portocervo: ['open'],
  lisbon: [['tile', 6.875, 9.425, -4.7, -1.675], ['soft', -1, 14, -4.7, 1], 'street'], santorini: [['cave', -2.5, 2.5, 0.35, 4.4], 'terrace'], exeter: [['tile', 0, 1.9, 3.95, 6.2, 0, 3, 0.8], 'soft'],
  lyngen: [['timber', -3.9, 3.9, 3.06, 8.9], 'hills'], library: [['hall', -6.2, 5.6, 0, 12.1], 'hills'],
  riad: [['salon', -3.7, 3.7, -12.5, -5.7, 0, 5.4], ['court', -6, 6, -5.7, 6.3, 0, 8.4], 'terrace'], eiffel: [['tile', -5.5, -0.2, 4.4, 12, 0, 3.1, 0.8], ['salon', -5.5, 5.6, 0, 12, 0, 3.1, 0.75], 'high'],
  venice: [['salon', -20, 20, 0, 20], 'canal'], zermatt: [['timber', -20, 20, 0, 20], 'hills'], maldives: [['tile', -4.6, 4.6, 8.4, 12.3, 0, 6.5, 0.6], ['timber', -4.6, 4.6, 0, 8.4, 0, 6.5], 'open'],
  newyork: [['tile', -16, -10.1, 0, 9], ['soft', -10, 0, 0, 12.6], 'high'], aurora: [['salon', -6, 6, 0, 8.8, 0, 3.6, 0.7], 'open'], madrid: [['timber', -5.2, 5.2, 3.75, 7.5], 'high'],
  trombeta: [['steam', 11.6, 14.2, 7.6, 14], ['cabin', 14.2, 17.1, 7.6, 14], ['cabin', 17.1, 30, -5, 14], ['tile', 6.4, 11.6, 7.6, 14], ['cabin', -5, 6.4, 5, 14], ['tile', -5, 30, -5, 14, -9, 9, 0.7]],
  conservatory: [['glass', -30, 30, -5.8, 5.8], 'terrace'], beverly: ['terrace'], kyoto: [['tile', 3.4, 9, -3.5, 3, -2, 5, 0.5], ['soft', -2.5, 2.6, -0.1, 7, -2, 5, 0.8], 'terrace'],
  margutta: [['timber', -3, 5.5, 0.1, 9, -1, 3.2], 'high'], farme: ['open'], casuarina: [['tile', -13.6, -9.2, -8.4, -4, -2, 6, 0.7], ['cave', 13.2, 17.8, 19.2, 23.8, 9, 20, 0.7], 'terrace'], crimson: ['club'], prague: [['high', 25, 45, -10, 10, 20, 90], 'square'],
  keystone: ['vault'], dressing: ['cabin'], versailles: [['gallery', -40, 40, -0.95, 12], 'terrace'], tuscany: [['timber', -4.3, 4.3, 3.2, 9], ['porch', -4.5, 4.5, 0.4, 3.2], 'open'],
  cappadocia: [['cave', -4.7, 4.7, 0.3, 6.3, 0, 4.2], 'hills'], mystery: ['salon']
};
// ---------- surround ----------
function srMode() { let v = 'auto'; try { v = localStorage.getItem('places-surround') || 'auto'; } catch (e) { } return v === 'on' || v === 'off' ? v : 'auto'; }
function srOn() { if (window.__surround !== undefined) return !!window.__surround; const m = srMode(); return m === 'on' || m === 'auto' && (XR.on || VR.active); }
function srSet(m) { try { localStorage.setItem('places-surround', m); } catch (e) { } srSync(); if (typeof XUI !== 'undefined') XUI.dirty = true; srUI(); }
function srUI() { const m = srMode(); document.querySelectorAll('[data-surround]').forEach(b => b.classList.toggle('on', b.dataset.surround === m)); }
// a new panner's model. A burst of short sounds (hooves, wheels on joints) keeps to the plain one past eight in a second: nobody can place each of them, and every
// head-model panner is a small convolution of its own
function srModel() { const S = SND.sr || (SND.sr = { on: srOn(), L: [], t: -9, n: 0 }), t = SND.ctx.currentTime; if (!S.on) return 'equalpower'; if (!SND.ready) return 'HRTF'; if (t - S.t > 1) { S.t = t; S.n = 0; } return ++S.n > 8 ? 'equalpower' : 'HRTF'; }
// The head model takes 5-8 dB off white noise but only about 1 off the places' own, mostly low, sounds (measured): SR_UP gives that back, on a gain that
// sits behind the panner (p.connect and p.disconnect speak for it)
const SR_UP = 1.2, srGain = p => { p.srG.gain.value = p.panningModel === 'HRTF' ? SR_UP : 1; };
function srTrack(p) { const S = SND.sr, L = S.L; const g = p.srG = SND.ctx.createGain(); p.connect(g); p.connect = (d, ...a) => g.connect(d, ...a); p.disconnect = (...a) => g.disconnect(...a); srGain(p); if (L.length > 160) S.L = L.filter(r => r.deref()); S.L.push(new WeakRef(p)); }
function srSync() { const S = SND.sr; if (!S) return; const on = srOn(); if (on === S.on) return; S.on = on; S.L = S.L.filter(r => { const p = r.deref(); if (p) { p.panningModel = on ? 'HRTF' : 'equalpower'; srGain(p); } return p; }); }
// ---------- echo ----------
function echoIR(c, name) {   // wet only, unit energy in each ear, so 'wet' is the echo's level against the sound that makes it
  const K = ECHO_K[name], sr = c.sampleRate, late = K.late || [], n = Math.ceil(sr * Math.max(K.rt * 1.05 + (K.pre || 0), late.length ? late[late.length - 1][0] + 0.12 : 0)), b = c.createBuffer(2, n, sr), L = b.getChannelData(0), R = b.getChannelData(1);
  let seed = 7919; for (const ch of name) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0; const rnd1 = mulberry32(seed);
  const hit = (t, g, pan, dull) => { const i0 = Math.round(t * sr), w = Math.max(1, Math.round(sr * dull)), gl = g * Math.sqrt((1 - pan) / 2), gr = g * Math.sqrt((1 + pan) / 2); for (let k = 0; k < w && i0 + k < n; k++) { const e = (1 - Math.cos(TAU * (k + 0.5) / w)) / w; L[i0 + k] += gl * e; R[i0 + k] += gr * e; } };
  // first and second reflections off the box's six faces, heard from a little off its middle
  const sz = K.size, src = [sz[0] * 0.36, sz[1] * 0.3, Math.min(sz[2] * 0.5, 1.4)], ear = [sz[0] * 0.55, sz[1] * 0.62, Math.min(sz[2] * 0.5, 1.3)], d0 = Math.hypot(src[0] - ear[0], src[1] - ear[1], src[2] - ear[2]);
  const im = (a, k) => k === 0 ? src[a] : k === 1 ? -src[a] : 2 * sz[a] - src[a];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) { const o = (i > 0) + (j > 0) + (k > 0); if (!o || o > 2 || K.open && k === 2) continue; const v = [im(0, i) - ear[0], im(1, j) - ear[1], im(2, k) - ear[2]], d = Math.hypot(...v); hit((d - d0) / 343, 3.2 * Math.pow(0.72, o) * Math.max(d0, 1.5) / d, clamp(v[0] / d, -0.9, 0.9), 0.00018 * o); }
  for (const [t, g, p] of late) { hit(t, g * 5, p, 0.0006); hit(t + 0.011, g * 3, p * 0.6, 0.0009); hit(t + 0.027, g * 2, p, 0.0012); }
  // the tail: a slow dull part and a quicker bright one
  const s0 = Math.round(sr * (K.pre || Math.min(0.03, Math.cbrt(sz[0] * sz[1] * sz[2]) / 343 * 1.2))), q = 6.908 / (K.rt * sr), qh = q / K.hf, al = 1 - Math.exp(-TAU * 1500 / sr), A = K.open ? 0.028 : 0.05, on = sr * 0.012; let l = 0, r = 0;
  let eL = Math.exp(-q), eH = Math.exp(-qh), gL = A, gH = A * 0.8; const hp = 1 - Math.exp(-TAU * 160 / sr); let bl = 0, br = 0;
  for (let i = s0; i < n; i++) { const a = rnd1() * 2 - 1, d = rnd1() * 2 - 1; l += (a - l) * al; r += (d - r) * al; const f = i - s0 < on ? (i - s0) / on : 1; const x = (l * 2 * gL + (a - l) * gH) * f, y = (r * 2 * gL + (d - r) * gH) * f; bl += (x - bl) * hp; br += (y - br) * hp; L[i] += x - bl; R[i] += y - br; gL *= eL; gH *= eH; }
  const tp = Math.min(n, Math.round(sr * 0.03)); for (let i = 0; i < tp; i++) { const f = i / tp; L[n - 1 - i] *= f; R[n - 1 - i] *= f; }
  for (const D of [L, R]) { let e = 0; for (let i = 0; i < n; i++) e += D[i] * D[i]; const g = 1 / Math.sqrt(e || 1); for (let i = 0; i < n; i++) D[i] *= g; }
  return b;
}
function echoInit(c) {
  try { const p = SND.hrWarm = c.createPanner(); p.panningModel = 'HRTF'; } catch (e) { }   // the browser fetches its head model now, not in the silence after the first switch
  const Z = ECHO[LOC.id]; if (!Z) return; const inp = c.createGain(), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 140; hp.Q.value = 0.5; inp.channelCount = 1; inp.channelCountMode = 'explicit'; SND.master.connect(inp); inp.connect(hp);
  const slot = () => { const v = c.createConvolver(), g = c.createGain(); v.normalize = false; g.gain.value = 0; v.connect(g); g.connect(SND.comp); return { v, g: g.gain, k: null, live: false, off: 0 }; };
  SND.echo = { c, hp, A: slot(), B: slot(), ir: {}, k: null, w: -1, todo: [...new Set(Z.map(z => Array.isArray(z) ? z[0] : z))].filter(k => ECHO_K[k]), t: 0 };
}
function echoAt(p) { for (const z of ECHO[LOC.id] || []) { if (!Array.isArray(z)) return [z, 1]; if (p.x >= z[1] && p.x <= z[2] && p.z >= z[3] && p.z <= z[4] && (z[5] === undefined || p.y >= z[5] && p.y <= z[6])) return [z[0], z[7] || 1]; } return ['open', 1]; }
function echoUpdate(t) {
  srSync(); const E = SND.echo; if (!E) return; const [k, m] = echoAt(camera.position), K = ECHO_K[k], w = K && !window.__noEcho ? K.wet * m : 0;
  for (const s of [E.A, E.B]) if (s.live && s.off && t > s.off) { try { E.hp.disconnect(s.v); } catch (e) { } s.live = false; s.off = 0; }   // a faded slot stops costing anything
  if (k !== E.k || w !== E.w) {
    if (K && !E.ir[k]) { E.ir[k] = echoIR(E.c, k); E.todo = E.todo.filter(q => q !== k); }
    let s = [E.A, E.B].find(q => q.k === k && q.live); const o = [E.A, E.B].find(q => q !== s && q.live && !q.off);
    if (K && !s) { s = o === E.A ? E.B : E.A; if (s.live) E.hp.disconnect(s.v); if (s.k !== k) { s.v.buffer = E.ir[k]; s.k = k; } E.hp.connect(s.v); s.live = true; }
    if (s) { s.off = 0; s.g.setTargetAtTime(w, t, E.k === null ? 0.05 : 0.25); } if (o && o !== s) { o.g.setTargetAtTime(0, t, 0.25); o.off = t + 2; }
    E.k = k; E.w = w; E.t = t + 1.5; return;
  }
  if (E.todo.length && t > E.t) { const q = E.todo.shift(); if (!E.ir[q]) E.ir[q] = echoIR(E.c, q); E.t = t + 1; }
}
