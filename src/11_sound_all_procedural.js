// ===================== 11 SOUND (all procedural) =====================
const SND = { ctx: null, on: false, ready: false, waves: [], voices: [], next: {}, music: null };
function sndPanner(x, y, z, ref) { const p = SND.ctx.createPanner(); p.panningModel = srModel(); p.channelCount = 1; p.distanceModel = 'inverse'; p.refDistance = ref || 3; p.maxDistance = 300; p.rolloffFactor = 1.1; sndSetPos(p, x, y, z); srTrack(p); return p; }   // srModel: surround (18_echo)
function sndSetPos(p, x, y, z) { if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z); }
function sndInit() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  // the context is kept when the place changes inside the headset (a new one would need a fresh tap); every looping
  // source made here is tracked so the old place's sounds can be stopped (sndStopAll)
  const c = SND.ctx = SND.ctx || SND.spare || new AC(), sr = c.sampleRate; SND.spare = null;
  if (!SND.live) { SND.live = new Set(); for (const k of ['createBufferSource', 'createOscillator']) { const f = c[k].bind(c); c[k] = () => { const n = f(); SND.live.add(n); n.addEventListener('ended', () => SND.live.delete(n)); return n; }; } }
  SND.master = c.createGain(); SND.master.gain.value = 0;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; SND.master.connect(comp); comp.connect(c.destination); SND.comp = comp; SND.sr = null; echoInit(c);
  SND.ambLP = c.createBiquadFilter(); SND.ambLP.type = 'lowpass'; SND.ambLP.frequency.value = 16000; SND.ambLP.connect(SND.master);
  SND.amb = c.createGain(); SND.amb.connect(SND.ambLP);
  const len = sr * 4, nb = c.createBuffer(2, len, sr), pb = c.createBuffer(2, len, sr), nd = nb.getChannelData(0), pd = pb.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; nd[i] = w; b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0526; pd[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2; }
  // each noise is two ears wide: the same middle in both (a panner folds it back to that), and a side part that is a far-off stretch of the same noise, opposite in
  // each ear. Rain, wind and surf that have no place of their own open out round you instead of sitting in the middle of your head
  for (const b of [nb, pb]) { const l = b.getChannelData(0), r = b.getChannelData(1), m = l.slice(), h = len >> 1; for (let i = 0; i < len; i++) { const s = m[(i + h) % len] * 0.63, k = m[i] * 0.9; l[i] = k + s; r[i] = k - s; } }
  SND.noise = nb; SND.pink = pb;
  const loop = (buf) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.start(0, Math.random() * 3); return s; };
  if (LOC.ambience === 'beach') {
  for (let i = 0; i < 3; i++) { const s = loop(pb), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; const g = c.createGain(); g.gain.value = 0; const p = sndPanner(0, 0, -24, 4); s.connect(lp); lp.connect(g); g.connect(p); p.connect(SND.amb); SND.waves.push({ lp, g, p, off: (i - 1) * 16 }); }
  { const s = loop(pb), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; const g = c.createGain(); g.gain.value = 0.16; s.connect(lp); lp.connect(g); g.connect(SND.amb); SND.surf = g; }
  }
  { const s = loop(nb), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 0.5; const g = c.createGain(); g.gain.value = 0.02; s.connect(bp); bp.connect(g); g.connect(SND.amb); SND.wind = { g, bp }; }
  { const s = loop(nb), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 700; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000; const g = c.createGain(); g.gain.value = 0; s.connect(hp); hp.connect(lp); lp.connect(g); g.connect(SND.master); SND.rainG = g; SND.rainLP = lp; }
  SND.cic = [];
  if (LOC.ambience === 'beach') for (const pan of [-0.7, 0.6]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 4700 + pan * 300; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 5200; bp.Q.value = 5; const am = c.createGain(); am.gain.value = 0.5; const lfo = c.createOscillator(); lfo.frequency.value = 42 + pan * 6; const lg = c.createGain(); lg.gain.value = 0.5; lfo.connect(lg); lg.connect(am.gain); const g = c.createGain(); g.gain.value = 0; const sp = c.createStereoPanner ? c.createStereoPanner() : null; o.connect(bp); bp.connect(am); am.connect(g); if (sp) { sp.pan.value = pan; g.connect(sp); sp.connect(SND.amb); } else g.connect(SND.amb); o.start(); lfo.start(); SND.cic.push(g); }
  if (LOC.soundInit) LOC.soundInit(c, loop);
  SND.murmurBus = c.createGain(); SND.murmurBus.gain.value = 0; const mlp = c.createBiquadFilter(); mlp.type = 'lowpass'; mlp.frequency.value = 1700; SND.murmurBus.connect(mlp);
  SND.murmurPan = sndPanner(...(LOC.murmurPos ? LOC.murmurPos() : [0, 1.2, 0]), 4);   // a place without murmurPos (the Lisbon flat) has no crowd: see sndUpdate
  const mk = c.createGain(); mk.gain.value = LOC.murmurK || 1; mlp.connect(mk); mk.connect(SND.murmurPan); SND.murmurPan.connect(SND.master);   // murmurK: the crowd's own level in this place (tools/snd/murmur.py)
  const seats = [[-2.6, -1.8], [2.6, -1.8], [-1.8, -0.15], [0.4, 1.85]];
  for (let v = 0; v < 4; v++) {
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = v % 2 ? 190 : 120;
    const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 5; const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 7;
    const g = c.createGain(); g.gain.value = 0; o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(SND.murmurBus); o.start();
    SND.voices.push({ o, f1, f2, g, base: v % 2 ? rnd(180, 230) : rnd(105, 140), next: c.currentTime + rnd(0.2, 3) });
  }
  SND.music = musicInit();
  SND.ready = true; if (!SND.tick) SND.tick = setInterval(sndTick, 100);
  return true;
}
// Browsers only let audio start inside a tap (a "user activation"). Entering VR awaits the headset before anything else
// runs, so a context made after that stayed suspended and VR was silent. sndUnlock() is called synchronously inside the
// Start VR tap and inside every pinch (an XR select event counts as a tap); sndInit() then reuses that context.
// The unlocked context waits in SND.spare until sndInit builds the graph: code all over checks SND.ctx to mean "sound is set up".
function sndUnlock() { try { let c = SND.ctx || SND.spare; if (!c) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) c = SND.spare = new AC(); } if (c && c.state !== 'running') c.resume().catch(() => { }); } catch (e) { } }
function sndWanted() { try { return localStorage.getItem('places-sound') !== '0'; } catch (e) { return true; } }
// Audiobook: the place's own sound can be turned down so a book playing in another browser tab (ElevenReader) stays
// clear. A page can't draw another site or play its library, so the book plays in its own tab: the Quest Browser keeps
// a tab's audio going while you are in another tab of the same window, VR included. Places only uses Web Audio, which
// doesn't take audio focus, so it never pauses the book. The level is remembered (places-duck).
const DUCK_LV = [['full', 'Full', 1], ['soft', 'Softer', 0.5], ['quiet', 'Quiet', 0.25], ['faint', 'Faint', 0.1]];
const BOOK_URL = 'https://elevenreader.io/';
function sndDuck(k) {
  if (k !== undefined) { try { localStorage.setItem('places-duck', k); } catch (e) { }
    if (SND.ctx && SND.master && SND.on) SND.master.gain.setTargetAtTime(sndLevel(), SND.ctx.currentTime, 0.3);
    if (typeof uiDuck === 'function') uiDuck(); if (typeof XUI !== 'undefined') XUI.dirty = true; }
  let v = 'full'; try { v = localStorage.getItem('places-duck') || 'full'; } catch (e) { } return DUCK_LV.some(d => d[0] === v) ? v : 'full';
}
function sndLevel() { const k = sndDuck(); return 0.9 * DUCK_LV.find(d => d[0] === k)[2]; }
function soundToggle() {
  if ((!SND.ctx || !SND.ready) && !sndInit()) { toast('Sound is not supported in this browser'); return; }
  SND.on = !SND.on; if (SND.ctx.state !== 'running') SND.ctx.resume().catch(() => { }); try { localStorage.setItem('places-sound', SND.on ? '1' : '0'); } catch (e) { }
  SND.master.gain.setTargetAtTime(SND.on ? sndLevel() : 0, SND.ctx.currentTime, 0.25);
  if (SND.on && ENV.sw.radio) musicStart(); if (!SND.on) musicStop();
  uiSound();
}
function sndUpdate(dt) {
  if (!SND.ready || !SND.on) return;
  const c = SND.ctx, t = c.currentTime, L = c.listener, p = camera.position, fw = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  if (L.positionX) { L.positionX.value = p.x; L.positionY.value = p.y; L.positionZ.value = p.z; L.forwardX.value = fw.x; L.forwardY.value = fw.y; L.forwardZ.value = fw.z; L.upX.value = up.x; L.upY.value = up.y; L.upZ.value = up.z; }
  else { L.setPosition(p.x, p.y, p.z); L.setOrientation(fw.x, fw.y, fw.z, up.x, up.y, up.z); }
  for (const w of SND.waves) {
    const x = clamp(p.x + w.off, -72, 72), z = shoreZ(x) + 2.5; sndSetPos(w.p, x, 0.3, z);
    const ph = swPhJS(x, ENV.time);
    const env = ph < 0.1 ? 0.45 + 0.55 * (1 - ph / 0.1) : ph < 0.45 ? 0.15 + 0.4 * (1 - (ph - 0.1) / 0.35) : 0.1 + 0.08 * (1 - (ph - 0.45) / 0.55);
    w.g.gain.setTargetAtTime(env * 0.7, t, 0.06); w.lp.frequency.setTargetAtTime(ph < 0.1 ? 2200 : 700 + 600 * env, t, 0.08);
  }
  const under = siteCover(p.x, p.z) > 0.5 && p.y < FLOOR_Y + 3;
  SND.ambLP.frequency.setTargetAtTime(under ? 2600 : 16000, t, 0.3);
  const el = ENV.el, dayF = sstep(-6, 6, el), dusk = sstep(14, 2, el) * (1 - sstep(-14, -6, el) * 0.5), night = sstep(2, -8, el);
  SND.wind.g.gain.setTargetAtTime(0.02 + 0.03 * ENV.dark + 0.012 * Math.sin(ENV.time * 0.3), t, 0.5);
  SND.rainG.gain.setTargetAtTime(ENV.rain * 0.22, t, 0.5); SND.rainLP.frequency.setTargetAtTime(under ? 4500 : 7000, t, 0.3);
  SND.cic.forEach((g, i) => g.gain.setTargetAtTime(0.012 * dusk * (0.6 + 0.4 * Math.sin(ENV.time * 0.2 + i * 2)) * (1 - ENV.rain), t, 0.8));
  SND.murmurBus.gain.setTargetAtTime(LOC.murmurPos ? 0.35 + 0.25 * ENV.lampF : 0, t, 1);
  SND.dayF = dayF; SND.night = night;
  if (LOC.soundUpdate) LOC.soundUpdate(t, p, under);
  echoUpdate(t);
}
function sndStopAll() { if (!SND.ctx) return; scoreReset(); for (const n of SND.live) { try { n.stop(); } catch (e) { } try { n.disconnect(); } catch (e) { } } SND.live.clear(); for (const k of ['master', 'comp']) try { SND[k] && SND[k].disconnect(); } catch (e) { } }
function sndTick() {
  scoreTick();   // recorded music (18_score): first, because it also has to fall silent when the sound goes off
  if (!SND.on || !SND.ready) return; const c = SND.ctx, t = c.currentTime, p = camera.position;
  if (LOC.ambience === 'beach' && Math.random() < 0.1 * 0.7 * SND.dayF * (1 - ENV.rain) * (1 + 2.2 * sstep(14, 3, ENV.el) * sstep(-5, 0, ENV.el))) { const a = rnd(TAU), r = rnd(8, 35); birdCall(t + 0.05, p.x + Math.cos(a) * r, rnd(4, 11), Math.max(p.z + Math.sin(a) * r, -10)); }
  if (LOC.ambience === 'beach' && Math.random() < 0.1 * 1.4 * SND.night) { const a = rnd(TAU), r = rnd(6, 30); frogCroak(t + 0.05, p.x + Math.cos(a) * r, 0.3, Math.max(p.z + Math.sin(a) * r, 4)); }
  if (!LOC.quiet && LOC.clinkSpots && Math.random() < 0.1 * 0.12) clink(t + 0.05);
  if (LOC.soundTick) LOC.soundTick(t, p);
  for (const v of SND.voices) if (v.next < t + 0.6) speakPhrase(v);
  if (SND.music && SND.music.playing) (LOC.music === 'musette' ? musetteSchedule : musicSchedule)();
}
function env(g, t, a, peak, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
function birdCall(t, x, y, z) {
  const c = SND.ctx, pn = sndPanner(x, y, z, 6); pn.connect(SND.amb); const type = Math.floor(Math.random() * 3);
  const note = (t0, f0, f1, d, vol) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + d); o.connect(g); g.connect(pn); env(g, t0, 0.01, vol, d); o.start(t0); o.stop(t0 + d + 0.02); };
  if (type === 0) { note(t, 2500, 2900, 0.1, 0.12); note(t + 0.16, 3300, 3150, 0.08, 0.12); note(t + 0.3, 3100, 2300, 0.24, 0.13); }
  else if (type === 1) { const n = 2 + Math.floor(Math.random() * 2); for (let i = 0; i < n; i++) note(t + i * 0.22, 2100, 3500, 0.13, 0.09); }
  else { for (let i = 0; i < 9; i++) note(t + i * 0.055, 4300 + Math.random() * 600, 4900, 0.035, 0.05); }
}
function frogCroak(t, x, y, z) {
  const c = SND.ctx, pn = sndPanner(x, y, z, 4); pn.connect(SND.amb); const o = c.createOscillator(); o.type = 'square'; o.frequency.value = rnd(320, 520); const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 3; const g = c.createGain(); g.gain.value = 0; o.connect(bp); bp.connect(g); g.connect(pn);
  const n = 3 + Math.floor(Math.random() * 6); for (let i = 0; i < n; i++) { const t0 = t + i * 0.035; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.09, t0 + 0.008); g.gain.linearRampToValueAtTime(0, t0 + 0.028); }
  o.start(t); o.stop(t + n * 0.035 + 0.05);
}
function clink(t) {
  const c = SND.ctx, s = pick(LOC.clinkSpots()), pn = sndPanner(s[0], s[1], s[2], 2); pn.connect(SND.master);
  if (Math.random() < 0.6) { const k = rnd(0.9, 1.15); for (const [f, v] of [[2750, 0.05], [4130, 0.03], [6320, 0.02]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * k; o.connect(g); g.connect(pn); env(g, t, 0.002, v, rnd(0.3, 0.6)); o.start(t); o.stop(t + 0.7); } }
  else for (let i = 0; i < 4; i++) { const sN = c.createBufferSource(); sN.buffer = SND.noise; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = rnd(3000, 5000); bp.Q.value = 3; const g = c.createGain(); sN.connect(bp); bp.connect(g); g.connect(pn); const t0 = t + i * rnd(0.04, 0.09); env(g, t0, 0.002, 0.06, 0.04); sN.start(t0, Math.random() * 3, 0.06); }
}
const VOWELS = [[800, 1300], [500, 1900], [320, 2300], [520, 900], [340, 800], [650, 1150], [430, 1650]];
function speakPhrase(v) {
  const t0 = Math.max(v.next, SND.ctx.currentTime + 0.02); let t = t0;
  const laugh = Math.random() < 0.06, n = laugh ? 4 + Math.floor(Math.random() * 3) : 5 + Math.floor(Math.random() * 11), q = Math.random() < 0.25;
  for (let i = 0; i < n; i++) {
    const d = laugh ? rnd(0.1, 0.14) : rnd(0.11, 0.24), pr = i / n, vw = laugh ? VOWELS[0] : pick(VOWELS);
    const pitch = v.base * (laugh ? 1.5 : 1) * (1 + 0.14 * (1 - pr) + (q && i > n - 3 ? 0.25 : 0) - (!q && i === n - 1 ? 0.12 : 0) + rnd(-0.05, 0.05));
    v.o.frequency.setTargetAtTime(pitch, t, 0.03); v.f1.frequency.setTargetAtTime(vw[0], t, 0.025); v.f2.frequency.setTargetAtTime(vw[1], t, 0.025);
    const a = laugh ? 0.11 : rnd(0.06, 0.12); v.g.gain.setTargetAtTime(a, t, 0.02); v.g.gain.setTargetAtTime(a * 0.25, t + d * 0.7, 0.02);
    t += d;
  }
  v.g.gain.setTargetAtTime(0, t, 0.05); v.next = t + rnd(0.5, 3.0);
}
function soundThunder(delay, k) {
  if (!SND.on) return; const c = SND.ctx, t = c.currentTime + delay, s = c.createBufferSource(); s.buffer = SND.pink; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = rnd(140, 260); const g = c.createGain(); s.connect(lp); lp.connect(g); const a = rnd(TAU), pn = sndPanner(camera.position.x + Math.cos(a) * 60, camera.position.y + 45, camera.position.z + Math.sin(a) * 60, 80); pn.connect(SND.amb); g.connect(pn); k *= 1.3;   // from one side of the sky; the panner gives each ear about 0.7
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.9 * k, t + 0.3); for (let i = 1; i < 8; i++) g.gain.linearRampToValueAtTime(0.9 * k * (1 - i / 8) * rnd(0.5, 1), t + 0.3 + i * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + 6.5); s.start(t, Math.random() * 2); s.stop(t + 6.6);
}
// ---------- bossa nova radio ----------
const KS = {};
function ksBuffer(midi) {
  if (KS[midi]) return KS[midi];
  const c = SND.ctx, sr = c.sampleRate, f = 440 * Math.pow(2, (midi - 69) / 12), dur = 2.6, n = Math.floor(sr * dur), y = new Float32Array(n), D = sr / f - 0.5, L = Math.ceil(D) + 2;
  for (let i = 0; i < L; i++) y[i] = Math.random() * 2 - 1;
  for (let k = 0; k < 3; k++) for (let i = 0; i < L - 1; i++) y[i] = 0.5 * (y[i] + y[i + 1]);
  const decay = 0.9965 - Math.max(0, midi - 55) * 0.00018;
  for (let t = L; t < n; t++) { const d = t - D, i0 = Math.floor(d), fr = d - i0; const a = y[i0] * (1 - fr) + y[i0 + 1] * fr, b = y[i0 - 1] * (1 - fr) + y[i0] * fr; y[t] = decay * 0.5 * (a + b); }
  let mx = 0; for (let i = 0; i < n; i++) mx = Math.max(mx, Math.abs(y[i])); for (let i = 0; i < n; i++) y[i] = y[i] / (mx || 1) * (i > n - 2000 ? (n - i) / 2000 : 1);
  const b = c.createBuffer(1, n, sr); b.getChannelData(0).set(y); KS[midi] = b; return b;
}
const SONG = {
  A: [[45, [55, 60, 64, 71]], [38, [54, 60, 64, 69]], [43, [54, 59, 62, 67]], [36, [52, 55, 59, 64]], [42, [52, 57, 60, 66]], [47, [51, 57, 60, 63]], [40, [54, 59, 62, 67]], [45, [55, 61, 66, 69]]],
  B: [[38, [53, 57, 60, 64]], [43, [53, 59, 64, 67]], [36, [52, 55, 59, 62]], [41, [52, 57, 60, 65]], [47, [50, 53, 57, 62]], [40, [50, 53, 56, 59]], [45, [55, 60, 64, 71]], [45, [54, 57, 60, 64]]]
};
function musicInit() {
  const c = SND.ctx, M = { playing: false, step: 0, t: 0, bar: 0 };
  M.bus = c.createGain(); const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 110; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6000; const pk = c.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 1500; pk.gain.value = 3;
  const ws = c.createWaveShaper(); const cv = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 1.4); } ws.curve = cv;
  M.out = c.createGain(); M.out.gain.value = 0;
  M.bus.connect(hp); hp.connect(lp); lp.connect(pk); pk.connect(ws); ws.connect(M.out);
  M.pan = sndPanner(RADIO.pos[0], RADIO.pos[1], RADIO.pos[2], 2.5); M.out.connect(M.pan); M.pan.connect(SND.master);
  return M;
}
function musicStart() {
  if (LOC && LOC.music === 'none' || scoreHas()) return; const M = SND.music; if (!M) return; if (!M.playing) { M.playing = true; M.t = SND.ctx.currentTime + 0.1; M.step = 0; M.bar = 0; } M.out.gain.setTargetAtTime(0.55, SND.ctx.currentTime, 0.3); }
function musicStop() { const M = SND.music; if (!M) return; M.playing = false; M.out.gain.setTargetAtTime(0, SND.ctx.currentTime, 0.2); }
function musicSchedule() {
  const M = SND.music, c = SND.ctx, sd = 60 / 128 / 4;
  while (M.t < c.currentTime + 0.35) {
    const sec = Math.floor(M.bar / 8) % 4, prog = sec === 1 || sec === 3 ? SONG.B : SONG.A, ch = prog[M.bar % 8], s = M.step, t = M.t + (s % 2 ? sd * 0.08 : 0);
    const bassAt = { 0: [0, 1], 6: [0, 0.45], 8: [7, 0.85], 14: [7, 0.45] };
    if (bassAt[s]) bassNote(ch[0] + bassAt[s][0], t, bassAt[s][1]);
    const comp = M.bar % 2 ? [2, 6, 10, 13] : [0, 3, 6, 10, 12];
    if (comp.includes(s)) ch[1].forEach((m, i) => pluck(m, t + i * 0.009, rnd(0.55, 0.8) * (s === 0 ? 1 : 0.8)));
    brush(t, s % 4 === 0 ? 0.03 : 0.014);
    if ([0, 3, 6, 10, 13].includes(s) && M.bar % 2 === 0) rim(t);
    if (sec >= 1 && M.melody !== undefined && [0, 4, 7, 10, 12].includes(s) && Math.random() < 0.55) { const pool = ch[1].map(m => m + 12).concat([ch[1][1] + 14]); M.melody = pool.reduce((a, b) => Math.abs(b - M.melody) < Math.abs(a - M.melody) && Math.random() < 0.7 ? b : a, pick(pool)); pluck(M.melody, t, 0.75, true); }
    if (M.melody === undefined) M.melody = 72;
    M.step++; if (M.step >= 16) { M.step = 0; M.bar++; } M.t += sd;
  }
}
function pluck(m, t, v, lead) { const c = SND.ctx, s = c.createBufferSource(); s.buffer = ksBuffer(m); const g = c.createGain(); g.gain.value = v * (lead ? 0.4 : 0.26); s.connect(g); g.connect(SND.music.bus); s.start(t); s.stop(t + 2.2); }
function bassNote(m, t, v) { const c = SND.ctx, o = c.createOscillator(), o2 = c.createOscillator(); o.type = 'triangle'; const f = 440 * Math.pow(2, (m - 69) / 12); o.frequency.value = f; o2.frequency.value = f; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; const g = c.createGain(); o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(SND.music.bus); env(g, t, 0.012, 0.32 * v, 0.55); o.start(t); o2.start(t); o.stop(t + 0.6); o2.stop(t + 0.6); }
function brush(t, v) { const c = SND.ctx, s = c.createBufferSource(); s.buffer = SND.noise; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 4200; bp.Q.value = 0.7; const g = c.createGain(); s.connect(bp); bp.connect(g); g.connect(SND.music.bus); env(g, t, 0.02, v, 0.14); s.start(t, Math.random() * 3, 0.16); }
function rim(t) { const c = SND.ctx, s = c.createBufferSource(); s.buffer = SND.noise; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 5; const g = c.createGain(); s.connect(bp); bp.connect(g); g.connect(SND.music.bus); env(g, t, 0.001, 0.12, 0.04); s.start(t, Math.random() * 3, 0.05); }

