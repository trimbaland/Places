// ===================== 18 VOICES: PEOPLE WHO SPEAK, AND HOW FORWARD YOU WANT THEM (30 Dec 2026, Ollie: "short spoken lines", "more proactive") =====================
// A place's lines are { id: { t: words, s: seconds, d: mp3 } } in its own voice file (tools/snd/voices.py). voxInit(c, LINES) from the place's soundInit decodes them.
//   voxSay(id, [x, y, z], { who, at, v, ref, wet })  says a line from a place in the room, after whatever is being said now; returns the seconds until it is over.
//   With the sound off the words still come up as a caption and the time still passes, so a scene never waits for ever. voxDuck() is what music should be multiplied by.
// The switch (menMode): 'over' they come over and start things themselves, 'look' only when you ask, 'alone' nobody comes and nobody speaks. One setting for every place.
// ---------- the people you hear but never meet: chatter, vendors, laughter, cheers (36_crowd_voice_data.js, ElevenLabs takes; tools/snd/crowd.py) ----------
// crowdSay(id or [ids], dst, { at (context time), v, rate, from, len, lp }) plays one into any node and returns its length. 'babble' and 'men' are loops of shuffled words.
const CROWD = { c: null, b: {}, p: null, done: false };
function crowdInit(c) { if (CROWD.c === c) return CROWD.p; CROWD.c = c; CROWD.b = {}; CROWD.done = false; return CROWD.p = Promise.all(Object.keys(CROWD_VOX).map(k => { const s = atob(CROWD_VOX[k].d), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return c.decodeAudioData(u.buffer).then(b => { if (CROWD.c === c) CROWD.b[k] = b; }).catch(e => console.warn('crowd', k, e)); })).then(() => { if (CROWD.c === c) CROWD.done = true; }); }
function crowdSay(id, dst, o) { o = o || {}; const c = CROWD.c, k = Array.isArray(id) ? id[Math.floor(Math.random() * id.length)] : id, b = CROWD.b[k]; if (!c || !b) return 0; const r = o.rate || 1, t = Math.max(o.at || 0, c.currentTime + 0.01), L = o.len || b.duration / r, s = c.createBufferSource(), g = c.createGain(), v = o.v === undefined ? 1 : o.v; s.buffer = b; s.playbackRate.value = r; let n = g;
  if (o.lp) { n = c.createBiquadFilter(); n.type = 'lowpass'; n.frequency.value = o.lp; g.connect(n); } if (o.len) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.05); g.gain.setValueAtTime(v, t + L - 0.12); g.gain.linearRampToValueAtTime(0, t + L); s.loop = true; } else g.gain.value = v;
  s.connect(g); n.connect(dst); s.start(t, o.from || 0); s.stop(t + L + 0.05); return L; }
function crowdLoop(id, dst) { const c = CROWD.c; return CROWD.p.then(() => { const b = CROWD.b[id]; if (CROWD.c !== c || !b) return; const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 0.1; s.loopEnd = 0.1 + CROWD_VOX[id].s; s.connect(dst); s.start(0, 0.1 + Math.random() * (CROWD_VOX[id].s - 0.2)); }); }
// ---------- people who speak to you ----------
const VOX = { L: null, b: {}, until: 0, t0: 0, p: null, log: [] };
const voxT = () => typeof ENV !== 'undefined' ? ENV.time : 0;
function voxInit(c, L) { VOX.L = L; VOX.b = {}; VOX.until = VOX.t0 = 0; VOX.log = []; VOX.c = c; VOX.p = Promise.all(Object.keys(L).map(k => { const s = atob(L[k].d), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return c.decodeAudioData(u.buffer).then(b => { if (VOX.c === c) VOX.b[k] = b; }).catch(e => console.warn('voice', k, e)); })); }
function voxLines(L) { if (VOX.L !== L) { VOX.L = L; VOX.until = VOX.t0 = 0; VOX.log = []; } }   // a place calls this at the start, so captions work before the sound is on
const voxBusy = () => VOX.until > voxT();
function voxStop() { VOX.until = VOX.t0 = voxT(); if (VOX.src) { try { VOX.src.stop(); } catch (e) { } VOX.src = null; } clearTimeout(VOX.cap); }
function voxSay(id, pos, o) { o = o || {}; const l = VOX.L && VOX.L[id]; if (!l || menMode() === 'alone') return 0; const t = voxT(), wait = Math.max(o.at || 0, VOX.until > t ? VOX.until - t + 0.12 : 0); VOX.t0 = t + wait; VOX.until = VOX.t0 + l.s; VOX.log.push(id);
  const cap = () => toast((o.who ? o.who + ': ' : '') + '“' + l.t + '”'); clearTimeout(VOX.cap); if (wait < 0.05) cap(); else VOX.cap = setTimeout(cap, wait * 1000);
  const c = VOX.c, b = VOX.b[id]; if (c && b && SND.on && SND.amb) { const s = c.createBufferSource(), g = c.createGain(), hs = c.createBiquadFilter(), p = sndPanner(pos[0], pos[1], pos[2], o.ref || 1.6); s.buffer = b; g.gain.value = o.v === undefined ? 1 : o.v; hs.type = 'highshelf'; hs.frequency.value = 3200; hs.gain.value = o.far ? -7 : 0; s.connect(hs); hs.connect(g); g.connect(p); p.connect(VOX.out || SND.amb); if (o.verb) { const w = c.createGain(); w.gain.value = o.wet === undefined ? 0.25 : o.wet; g.connect(w); w.connect(o.verb); } s.start(c.currentTime + 0.02 + wait); VOX.src = s; }
  return wait + l.s; }
function voxDuck() { const t = voxT(); return t > VOX.t0 - 0.25 && t < VOX.until ? 0.3 : 1; }
// ---------- how forward ----------
const MEN = [['over', 'Come over'], ['look', 'Just look'], ['alone', 'Leave me alone']];
function menMode() { if (window.__men) return window.__men; let v = null; try { v = localStorage.getItem('men-mode'); } catch (e) { } return window.__men = MEN.some(m => m[0] === v) ? v : 'over'; }
function menSet(v, quiet) { window.__men = v; try { localStorage.setItem('men-mode', v); } catch (e) { } if (v === 'alone') voxStop(); if (typeof LOC.menChanged === 'function') LOC.menChanged(v); menChips(); if (typeof xrPanelDirty === 'function') xrPanelDirty(); if (!quiet) toast(v === 'over' ? 'They will come to you' : v === 'look' ? 'They will wait until you ask' : 'Nobody will bother you'); }
const menOpts = () => [{ id: 'men', label: 'Men: ' + MEN.find(m => m[0] === menMode())[1].toLowerCase(), on: menMode() !== 'alone' }];   // for LOC.xrOptions: one button that goes round the three
function menOpt(id) { if (id !== 'men') return false; const i = MEN.findIndex(m => m[0] === menMode()); menSet(MEN[(i + 1) % 3][0]); return true; }   // for LOC.xrOption
function menChips() { document.querySelectorAll('[data-men]').forEach(b => b.classList.toggle('on', b.dataset.men === menMode())); }
function menUI() { const sh = document.getElementById('sheetTime'); if (sh && !document.getElementById('menRow')) { const h = document.createElement('h3'), d = document.createElement('div'); h.textContent = 'The men'; d.className = 'chips'; d.id = 'menRow'; d.innerHTML = MEN.map(m => '<button data-men="' + m[0] + '">' + m[1] + '</button>').join(''); sh.appendChild(h); sh.appendChild(d); d.querySelectorAll('[data-men]').forEach(b => { b.onclick = () => menSet(b.dataset.men); }); } menChips(); }
// ---------- what your hands and eyes are doing ----------
// a hand lifted above your shoulders (true once for each lift), or held out in front of you
const _voxV = new THREE.Vector3(), _voxE = new THREE.Vector3(), _voxF = new THREE.Vector3();
function handLift() { if (!XR.on) return false; let r = false; camera.getWorldPosition(_voxE); for (const a of XR.aims) { const w = a.hand && a.hand.joints && a.hand.joints.wrist; if (!w || !a.hand.visible) continue; w.getWorldPosition(_voxV); const y = _voxV.y - _voxE.y; if (y > -0.14) { if (!a.up) r = true; a.up = true; } else if (y < -0.26) a.up = false; } return r; }
function handsOut() { if (!XR.on) return 0; let n = 0; camera.getWorldPosition(_voxE); for (const a of XR.aims) { const w = a.hand && a.hand.joints && a.hand.joints.wrist; if (!w || !a.hand.visible) continue; w.getWorldPosition(_voxV); if (Math.hypot(_voxV.x - _voxE.x, _voxV.z - _voxE.z) > 0.36 && _voxV.y > _voxE.y - 0.5) n++; } return n; }
// how squarely you are looking at a point: 1 is straight at it
function gazeAt(x, y, z) { camera.getWorldPosition(_voxE); camera.getWorldDirection(_voxF); return _voxV.set(x, y, z).sub(_voxE).normalize().dot(_voxF); }
