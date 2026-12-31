// ===================== 18 SCORE: RECORDED MUSIC FOR EVERY PLACE (30 Dec 2026, Ollie: "high quality ambient music suited to each scene") =====================
// music/<id>.js (tools/music.py) holds one track as short overlapping Opus pieces; build.py writes it to dist/places/t-<id>.<hash>.js (TRACK_FILES). music/places.json says which
// tracks a place plays (SCORE_USE): { list: [ids], late: [ids after dark], other lists by name (SCORE_AS asks for them), k: level, gap: [seconds of quiet between tracks] }. The music is
// simply there, in stereo and outside the room's echo, like a film's, unless SCORE_AS gives it a place in the room (a radio, a stage, a gramophone). scoreAt() plays one piece there on request.
// Only two pieces (about 40 s) are ever decoded, so a five-minute track costs the memory of a sound effect. It is Web Audio only: an <audio> element would pause Ollie's audiobook.
// The old synthesised tunes ask scoreHas() and stay quiet where there is a recording. For tests: window.__noScore = 1.
const SCORE = { data: {}, log: [], id: null, cur: null, here: null, next: 0, at: {}, mode: null, c: null };
const SCORE_LV = [['off', 'Off', 0], ['low', 'Low', 0.45], ['mid', 'Medium', 1], ['high', 'High', 1.8]];
function musicIn(id, d) { SCORE.data[id] = d; }
const scoreCfg = () => window.__noScore || !LOC ? null : SCORE_USE[LOC.id] || null;
const scoreHas = () => !!scoreCfg();
function scoreVol(k) {
  if (k !== undefined) { try { localStorage.setItem('places-music', k); } catch (e) { } if (k !== 'off' && !SCORE.cur) SCORE.next = 0; scoreUI(); if (typeof XUI !== 'undefined') XUI.dirty = true; }
  let v = 'mid'; try { v = localStorage.getItem('places-music') || v; } catch (e) { } return SCORE_LV.some(l => l[0] === v) ? v : 'mid';
}
// What each place wants just now, asked every tick: null = nothing (its own switch is off, the trio is resting), else { l: which list in places.json, out: the place's own speaker or room bus,
// at: [x, y, z, ref, lowpass] for a spot in the room, k }. With neither out nor at, the music is in stereo and everywhere. A change of `l` fades one tune out and starts the next.
const SCORE_AS = {
  paraty: () => ENV.sw.radio === false ? null : { l: 'list' },
  farme: () => FA.music === 'on' ? { l: 'list' } : null, casuarina: () => VC.music === false ? null : { l: 'list' }, madrid: () => MD.music === false ? null : { l: 'list' }, versailles: () => VG.music === 'off' ? null : { l: 'list' },
  beverly: () => { const h = ENV.hour; return BH.music === 'off' ? null : BH.music === 'radio' ? { l: 'radio', out: BHS.radio, k: 2 } : BH.music === 'band' && h > 16.9 && h < 24 && !BH.setDone ? { l: 'band', out: BHS.band, k: 2 } : { l: 'list' }; },
  crimson: () => { const m = crPlaying(); return m ? { l: m === 'trio' ? 'list' : 'solo', at: [CR.piano[0], 1.3, CR.piano[1], 7, 12000], k: 1.8 } : CR.music === 'off' || crOnStage() || (CR.W && CR.W.late) ? null : { l: 'quiet', k: 0.4 }; },
  keystone: () => { const m = kgPlaying(); return m ? { l: m === 'slow' ? 'slow' : 'list', out: KGS.box && KGS.box.in, k: 2 } : null; },
  trombeta: () => TBS.off || !(TB.audio && TB.audio.M) ? null : { l: TBS.mode === 'full' ? 'list' : 'slow', out: TB.audio.M.lim, k: 1.6 },
  dressing: () => VY.W && VY.W.show ? { l: 'list', out: VYS.pit && VYS.pit.in, k: 1.4 } : { l: 'quiet', k: 0.6 },
  prague: () => OT.mass > 0.5 ? { l: 'mass', out: OTS.ch, k: 12 } : OT.music === false ? null : { l: 'list' },
  country: () => DX.play ? { l: 'piano', out: DRS.pianoIn, k: 1.8 } : DR.music ? { l: DR.xmas ? 'xmas' : 'gramo', out: DRS.gramoIn, k: 5 } : { l: DR.xmas ? 'xmas' : 'list', k: 0.8 },
};
function scoreWant() { if (SCORE.here) return SCORE.here; const f = SCORE_AS[LOC.id]; try { return f ? f() : { l: 'list' }; } catch (e) { return { l: 'list' }; } }
const scoreLv = w => { const v = SCORE_LV.find(l => l[0] === scoreVol())[2]; return w && w.tap ? Math.max(1, v) : v; };
function scoreLevel(w) { const S = SCORE, C = scoreCfg(), T = S.cur; if (!T || !T.g) return; const v = C && SND.on && w ? scoreLv(w) * (C.k || 1) * (w.k || 1) * sndLevel() * voxDuck() : 0; if (Math.abs(v - T.v) > 0.004) { T.v = v; T.g.gain.setTargetAtTime(v, S.c.currentTime, v < 0.01 ? 0.25 : 0.5); } }
function scoreDrop(T, fade) { const c = SCORE.c, t = c.currentTime; if (T.g) { T.g.gain.cancelScheduledValues(t); if (fade) T.g.gain.setTargetAtTime(0, t, fade / 4); else T.g.gain.value = 0; } for (const s of T.src) try { s.stop(t + (fade || 0)); } catch (e) { } setTimeout(() => { for (const n of T.nodes || []) try { n.disconnect(); } catch (e) { } }, (fade || 0) * 1000 + 200); }
function scoreStop(fade) { const S = SCORE, T = S.cur; S.cur = null; if (T) scoreDrop(T, fade); }
function scoreReset() { const S = SCORE; if (S.c) scoreStop(); S.cur = S.here = null; S.id = null; S.data = {}; S.at = {}; S.mode = null; S.next = 0; S.off = undefined; }   // sndStopAll: the place is going, and its music with it
function scoreOut(T, w) { const c = SCORE.c, g = T.g = c.createGain(); T.v = 0; g.gain.value = 0; T.nodes = [g]; T.out = w.out || null; if (w.out) { g.connect(w.out); return; } if (!w.at) { g.connect(c.destination); return; }
  const p = sndPanner(w.at[0], w.at[1], w.at[2], w.at[3] || 3), l = c.createBiquadFilter(); p.channelCount = 2; l.type = 'lowpass'; l.frequency.value = w.at[4] || 14000; g.connect(l); l.connect(p); p.connect(SND.amb); T.nodes.push(l, p); }
const scoreKey = w => w.l === 'list' && scoreCfg().late && ENV.el < -7 ? 'late' : w.l;
const scoreList = w => { const C = scoreCfg(); return C[scoreKey(w)] || C.list; };
// v136: on claude.ai the tracks come from the artifact's asset store (/_blob/<id>, music/store.json), elsewhere (offline app, tests) from their own files; if one fails, the other is tried
async function scoreFetch(id) { const f = TRACK_FILES[id], a = TRACK_STORE[id] && '/_blob/' + TRACK_STORE[id], L = window.claude && !window.__APP ? [a, f] : [f, a]; let err = null; for (const u of L) if (u) try { await loadScript(u); if (SCORE.data[id]) return; } catch (e) { err = e; } throw err || new Error('no track ' + id); }
async function scoreLoad(id) { if (!SCORE.data[id]) try { await scoreFetch(id); } catch (e) { SCORE.log.push('track did not load: ' + id); } return SCORE.data[id] || null; }
async function scorePiece(D, k) { return SCORE.c.decodeAudioData(Uint8Array.from(atob(D.c[k]), x => x.charCodeAt(0)).buffer); }
// piece k starts at k * step and runs `lap` seconds into the next one; both hold the same music there, so a straight crossfade cannot be heard
async function scoreQueue(T) { const S = SCORE, D = T.d, k = T.k++, c = S.c; T.busy = true; const seek = T.seek, n = T.n; let b = null; try { b = await scorePiece(D, k); } catch (e) { S.log.push('piece ' + k + ' of ' + T.id + ': ' + e); } if (T.n !== n) return; T.busy = false; if (S.cur !== T) return; if (!b) { T.k = D.c.length; T.end = 0; return; }
  const last = k === D.c.length - 1, s = c.createBufferSource(), g = c.createGain(); let from = 0; if (seek !== undefined) { T.seek = undefined; from = seek - k * D.step; T.t0 = Math.max(T.when || 0, c.currentTime + 0.1) - seek; T.when = 0; }
  let at = T.t0 + k * D.step + from; const late = c.currentTime + 0.04 - at; if (late > 0) { T.t0 += late; at += late; }   // a slow decode moves the rest of the track rather than losing a beat
  const out = T.t0 + (k + 1) * D.step; s.buffer = b; s.connect(g); g.connect(T.g); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(1, at + (from || !k ? 0.01 : D.lap)); if (!last) { g.gain.setValueAtTime(1, out); g.gain.linearRampToValueAtTime(0, out + D.lap); }
  s.start(at, from); T.end = last ? T.t0 + D.s : out + D.lap; s.stop(T.end + 0.05); T.src.push(s); if (T.src.length > 3) T.src.shift(); }
// jump to `sec` in the track, heard at audio time `when` (Trombeta's red button)
function scoreSeek(sec, when) { const S = SCORE, T = S.cur; if (!T || !T.d || !T.t0) return false; const t = Math.max(when || 0, S.c.currentTime + 0.1); for (const s of T.src) try { s.stop(t); } catch (e) { } T.src = []; T.n = (T.n || 0) + 1; T.busy = false; T.k = Math.min(T.d.c.length - 1, Math.floor(sec / T.d.step)); T.seek = sec; T.when = t; T.t0 = t - sec; return true; }
function scorePick(w) { const S = SCORE, L = scoreList(w), key = scoreKey(w); S.at[key] = S.at[key] === undefined ? 0 : (S.at[key] + 1) % L.length; return L[S.at[key]]; }
async function scorePlay(id, w) { const S = SCORE, T = S.cur = { id, k: 0, src: [], t0: 0, end: 0, seek: w.from || scoreCfg().from || 0, busy: false, wait: 1 }; scoreOut(T, w); if (!S.data[id]) try { await scoreFetch(id); } catch (e) { S.log.push('track did not load: ' + id); } if (S.cur !== T) return; T.d = S.data[id]; if (!T.d) { S.cur = S.here = null; S.next = S.c.currentTime + 20; return; } T.wait = 0; T.k = Math.floor(T.seek / T.d.step); scoreUI(); if (typeof XUI !== 'undefined') XUI.dirty = true; }
function scoreTick() { const S = SCORE, C = scoreCfg(); if (!C || !SND.ctx || !SND.ready) return; if (S.id !== LOC.id || S.c !== SND.ctx) { scoreReset(); S.c = SND.ctx; S.id = LOC.id; S.next = S.c.currentTime + (C.first === undefined ? 1.5 : C.first); }
  const t = S.c.currentTime, w = scoreWant(), on = w && SND.on && scoreLv(w) > 0; scoreLevel(w);
  if (!on) { if (S.off === undefined) S.off = t; if (S.cur && t - S.off > 1.5) { scoreStop(); S.here = null; S.next = 0; S.mode = null; } return; } S.off = undefined;
  if (!S.here && S.mode !== w.l) { if (S.mode && S.cur) { scoreStop(1.6); S.next = t + 0.9; } else if (S.mode) S.next = Math.min(S.next, t + 0.5); S.mode = w.l; }
  const T = S.cur; if (!T) { if (t >= S.next) scorePlay(S.here ? S.here.id : scorePick(w), w); return; } if (T.wait) return;
  if (!T.busy && T.k < T.d.c.length && (!T.t0 || T.seek !== undefined || t > T.t0 + T.k * T.d.step - 14)) scoreQueue(T);
  else if (!T.busy && T.k >= T.d.c.length && T.seek === undefined && t > T.end + 0.1) { const g = w.gap || C.gap || [12, 35]; delete S.data[T.id]; scoreStop(); if (S.here) { S.here = null; S.mode = null; } S.next = t + rnd(g[0], g[1]); scoreUI(); } }
// one recording, once, over whatever was playing: w = { at: [x, y, z, ref, lowpass] or out, k, tap: true = someone asked for it, so it plays even with the music off, from: seconds in }
function scoreAt(id, w) { const S = SCORE; if (!scoreHas() || !TRACK_FILES[id] || !SND.ctx || !SND.on) return false; if (S.id !== LOC.id) scoreTick(); scoreStop(1.2); S.here = Object.assign({ l: 'here', id }, w); S.next = S.c.currentTime + 0.3; return true; }
function scoreAtStop(id) { const S = SCORE; if (S.here && (!id || S.here.id === id)) { S.here = null; S.mode = null; scoreStop(2.5); S.next = S.c.currentTime + 8; } }
const scoreAtOn = id => !!(SCORE.here && SCORE.here.id === id);
function scoreSkip() { const S = SCORE; if (!scoreHas()) return; if (scoreVol() === 'off') scoreVol('mid'); if (!SND.on) { toast('Sound is off: turn it on to hear the music'); return; } if (S.c) scoreStop(1.2); S.here = null; S.next = 0; const w = scoreWant(); if (!w) return; const L = scoreList(w), q = S.at[scoreKey(w)], T = TRACKS[L[q === undefined ? 0 : (q + 1) % L.length]]; if (T) toast('Next: ' + T.t + ', ' + T.by); }
const scoreNow = () => { const T = SCORE.cur && TRACKS[SCORE.cur.id]; return T ? T.t + ', ' + T.by : ''; };
function scoreUI() { const q = scoreVol(); document.querySelectorAll('[data-score]').forEach(b => b.classList.toggle('on', b.dataset.score === q)); const n = document.getElementById('scoreNow'); if (n) n.textContent = scoreNow() ? 'Playing: ' + scoreNow() : scoreHas() ? 'Between two pieces' : 'No recorded music here yet'; }
function scoreInit() { const r = document.getElementById('scoreChips'); if (!r) return; r.innerHTML = SCORE_LV.map(([k, n]) => `<button data-score="${k}">${n}</button>`).join('') + '<button id="scoreSkip">Next piece</button>'; r.querySelectorAll('[data-score]').forEach(b => { b.onclick = () => { scoreVol(b.dataset.score); if (!SND.on) toast('Sound is off: turn it on to hear the music'); }; }); document.getElementById('scoreSkip').onclick = scoreSkip;
  const w = document.getElementById('scoreWho'); if (w) w.textContent = Object.values(TRACKS).map(T => `“${T.t}” by ${T.by} (${T.lic}${T.url ? ', ' + T.url : ''})`).join('; ') + (Object.keys(TRACKS).length ? '. Shortened and levelled for Places.' : ''); scoreUI(); }
