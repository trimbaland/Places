// ===================== 361 KEYSTONE GYM: "SPOT ME", AND WHAT THE MEN SAY (30 Dec 2026, Ollie: "more fun, sexy, proactive", "I really like the short spoken lines") =====================
// Kwame picks you: he calls you from across the floor, comes over with the dumbbells and has five left. You count: tap him, or lift a hand above your shoulders, each time he gets to the top.
// If you don't, he waits, teases, and in the end counts it himself: nothing ever gets stuck. The fifth sticks half way until you hold out your hands (or tap). Then the lamps die, and he is back
// without the weights for the lean and the wink that were already filmed (v_kwame). Lines: 360 (KG_VOX), played by 18_voices.
KG_VIP.spot = { s: 'kwame', hide: ['kwame'] }; KG_VTINT.v_spot = 0.74;
KG_OVER.spot = 'Kwame wants you to count'; KG_MORE.spot = 'He needs a number, not a compliment';
KG_ORD.splice(KG_ORD.indexOf('kwame'), 1); KG_ORD.unshift('spot'); KG_ORD.push('kwame');
// what each of them says: as he comes over, if you ask for more, and as he goes
const KG_SAY = { spot: { n: 'Kwame', over: 'kwame1' }, kwame: { n: 'Kwame', more: 'kwame15', bye: 'kwame14' }, dre: { n: 'Dre', over: 'dre1', more: 'dre2', bye: 'dre3' }, jake: { n: 'Jake', over: 'jake1', more: 'jake2' }, pair: { n: 'Jake', over: 'jake3' }, mateo: { n: 'Mateo', over: 'mateo1', more: 'mateo2' }, oil: { n: 'Mateo', over: 'mateo3' }, kai: { n: 'Kai', over: 'kai1', more: 'kai2' },
  marcus: { n: 'Marcus', over: 'marcus1', more: 'marcus2', bye: 'marcus3' }, finn: { n: 'Finn', over: 'finn1', bye: 'finn2' }, arjun: { n: 'Arjun', over: 'arjun1', more: 'arjun2' }, tane: { n: 'Tane', over: 'tane1', more: 'tane2' }, duel: { n: 'Isaac', over: 'isaac1' } };
function kgSay(k, what, pos, o) { const S = KG_SAY[k], id = S && S[what]; if (!id || kgSnap()) return 0; return voxSay(id, pos, Object.assign({ who: S.n, verb: KGS.verb, ref: 1.8 }, o)); }
const kgMouth = () => { const P = KGM.mesh['v_' + KG.vipK]; return [P.x, 1.66, P.z + 0.15]; };
// he calls from where he stands; the walkers from the far end of the gym
const kgSayOver = k => kgSay(k, 'over', [KG.vipFrom[0], 1.66, KG.vipFrom[1]], { v: 1.5, wet: 0.4 });
// as he goes: the walkers from just behind your ear, once their steps have stopped there
function kgSayBye(k) { const c = camera.position; if (KG_VIP[k].walk) kgSay(k, 'bye', [c.x + 0.3, c.y + 0.08, c.z + 0.42], { at: 3.7, ref: 0.6, v: 0.8, wet: 0.06 }); else kgSay(k, 'bye', kgMouth(), { at: 0.2 }); }
// ---------- five left ----------
const KG_SP = { up: 1.45, down: 1.9, wait: [3.2, 7.6, 11.5], help: [2.4, 6.6] };
function kgSpotReset() { KG.spt = { ph: 'ask', t: 0, n: 0, f: 0, hit: false, nag: 0, said: false }; if (KG.tly) KG.tly.n = null; kgTally(0); }
function kgSpotHit() { const S = KG.spt; if (S && KG.vipK === 'spot' && (S.ph === 'top' || S.ph === 'stall' || (S.ph === 'up' && S.t > KG_SP.up * 0.6))) S.hit = true; return true; }
function kgSpotTo(ph) { const S = KG.spt; S.ph = ph; S.t = 0; S.nag = 0; S.said = false; }
function kgSpotSay(n, o) { return voxSay('kwame' + n, kgMouth(), Object.assign({ who: 'Kwame', verb: KGS.verb, ref: 1.8, v: n < 7 ? (n === 2 ? 2.3 : n === 4 ? 1.9 : 1.5) : 1.2 }, o)); }
function kgSpotStep(dt) { const P = KGM.mesh.v_spot; if (!KG.spt) kgSpotReset(); const S = KG.spt, e = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, K = KG_SP, pos = [P.x, 1.5, P.z];
  if (kgSnap()) { const q = KG.qaSp || {}; S.f = q.f === undefined ? 0.8 : q.f; kgTally(q.n === undefined ? 3 : q.n); kgFrame(P, S.f * (P.M.n - 1.001)); return; }
  if (!KG.dropped) { S.f = 0; kgFrame(P, 0); return; }
  S.t += dt; const up = handLift(), out = S.ph === 'stall' && handsOut() > 0; if (up) kgSpotHit(); if (out && S.t > 0.6) S.hit = true;
  if (S.ph === 'ask') { if (!S.said) { S.said = true; S.d = kgSpotSay(2, { at: 0.35 }); } if (S.t > (S.d || 1.4) + 0.2) kgSpotTo('up'); }
  else if (S.ph === 'up') { if (!S.said) { S.said = true; kgBreath(pos, 0.15, true); } S.f = e(S.t / K.up); if (S.t >= K.up) kgSpotTo('top'); }
  else if (S.ph === 'top') { S.f = 1 - 0.012 * (0.5 - 0.5 * Math.cos(S.t * 2.6)) - 0.004 * Math.sin(S.t * 23) * sstep(3, 9, S.t);
    if (S.hit || S.t > (S.free ? 2.4 : K.wait[2])) { S.own = !S.hit; S.hit = false; S.n++; S.free = (S.free || 0) + (S.own ? 1 : 0); voxStop(); kgSpotSay(2 + S.n); kgTally(S.n); kgSpotTo('down'); }
    else if (!S.free && S.nag < 2 && S.t > K.wait[S.nag]) { S.nag++; kgSpotSay(6 + S.nag); } }
  else if (S.ph === 'down') { if (!S.said) { S.said = true; kgBreath(pos, 0.07, false); } S.f = 1 - e(S.t / K.down); if (S.t > K.down + 0.35) { if (S.n >= 4) kgSpotTo('last'); else kgSpotTo('up'); } }
  // the last one: it goes up slowly, sticks, shakes
  else if (S.ph === 'last') { if (!S.said) { S.said = true; kgBreath(pos, 0.18, true); kgSpotSay(9); } S.f = 0.52 * e(S.t / 2.1); if (S.t > 2.1) { kgSpotTo('stall'); kgTally(-1); } }
  else if (S.ph === 'stall') { S.f = 0.52 + 0.03 * Math.sin(S.t * 1.7) * sstep(0, 1, S.t) + 0.007 * Math.sin(S.t * 31); if (S.hit || S.t > K.help[1] + 1) { S.own = !S.hit; S.hit = false; S.from = S.f; voxStop(); if (S.own) kgSpotSay(12); kgSpotTo('push'); } else if (S.nag < 1 && S.t > K.help[0]) { S.nag++; kgSpotSay(10); kgBreath(pos, 0.12, true); } }
  else if (S.ph === 'push') { S.f = lerp(S.from, 1, e(S.t / (S.own ? 2.2 : 1.15))); if (S.t > (S.own ? 2.2 : 1.15)) { S.n = 5; kgTally(5); if (!S.own) kgSpotSay(11); if (KGS.c && SND.on) kgCheer(true); KG.jetT = 0; kgSpotTo('held'); } }
  else if (S.ph === 'held') { S.f = 1 - 0.01 * Math.sin(S.t * 3); if (S.t > 1.0) kgSpotTo('rest'); }
  else if (S.ph === 'rest') { S.f = 1 - e(S.t / 1.5); if (!S.said && S.t > 1.45) { S.said = true; kgBellSnd([P.x, 0.4, P.z], 0.16, 1); kgBreath(pos, 0.16, true); } if (S.t > 2.1 && !voxBusy() && KG.vipW === 'spot') { KG.vipW = 'kwame'; KG.spN = (KG.spN || 0) + 1; KG.spWon = !S.own; } }
  kgFrame(P, S.f * (P.M.n - 1.001)); }
// the wink: he is back without the weights, and this time the line is for you
function kgSpotThanks() { if (KG.vipK !== 'kwame' || !KG.spWon || !KG.dropped || KG.vipU - KG.vipD < 1.1) return; KG.spWon = false; kgSpotSay(13); }
// ---------- the interval timer on its stand: it counts what you count, and says how ----------
function kgTallyBuild() { const c = document.createElement('canvas'); c.width = 384; c.height = 256; const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4; const G = [], a = (g, x, y, z, rx, ry, rz) => { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(mtx(x, y, z, rx, ry, rz)); G.push(g); };
  a(roundBoxG(0.40, 0.275, 0.06, 0.018, 3), 0, 1.02, -0.034); a(cylG(0.011, 0.011, 0.62, 12), 0, 0.58, -0.035); a(cylG(0.02, 0.02, 0.06, 12), 0, 0.3, -0.035); for (let k = 0; k < 3; k++) { const t = k * TAU / 3 + 0.5; a(cylG(0.009, 0.009, 0.4, 8), Math.sin(t) * 0.125, 0.155, -0.035 + Math.cos(t) * 0.125, 0, 0, 0); G[G.length - 1].applyMatrix4(mtx(-Math.sin(t) * 0.125, -0.155, 0.035 - Math.cos(t) * 0.125)); G[G.length - 1].applyMatrix4(new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(Math.cos(t), 0, -Math.sin(t)), -0.72)); G[G.length - 1].applyMatrix4(mtx(Math.sin(t) * 0.125, 0.155, -0.035 + Math.cos(t) * 0.125)); }
  const me = new THREE.Mesh(mergeGeos(G), MATS.kgEnam), fc = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.24), new THREE.MeshBasicMaterial({ map: tx })); fc.position.set(0, 1.02, 0.001); me.name = 'kgtally'; fc.name = 'kgtallyF'; me.add(fc); me.userData.noEnv = fc.userData.noEnv = true; me.castShadow = false; scene.add(me); KG.tly = { me, c, tx, n: null }; kgTally(0); }
function kgTally(n) { const T = KG.tly; if (!T || T.n === n) return; T.n = n; const g = T.c.getContext('2d'), w = 384, h = 256, xr = XR.on, F = (s, k) => (k || 700) + ' ' + s + 'px "Arial Narrow", Arial, sans-serif'; g.fillStyle = '#0b0605'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; const say = (t, s, y, col, b) => { g.font = F(s); g.shadowColor = col; g.shadowBlur = b; g.fillStyle = col; g.fillText(t, w / 2, y, w - 24); g.shadowBlur = 0; };
  if (n < 0) { say('HELP HIM', 74, 100, '#ff5a2a', 18); say(xr ? 'hold out your hands' : 'tap him', 36, 186, '#ffb45c', 6); } else { say(String(n), 176, 104, '#ffa238', 22); say(n >= 5 ? 'done' : xr ? 'lift a hand at the top' : 'tap him at the top', 34, 218, '#ffb45c', 5); } T.tx.needsUpdate = true; }
function kgTallyStep() { const T = KG.tly; if (!T) return; const on = KG.vipK === 'spot', P = KGM.mesh.v_spot; T.me.visible = on || KG.warmN > 0; if (on) { T.me.position.set(P.x + 0.86, 0, P.z + 0.12); const c = camera.position; T.me.rotation.y = Math.atan2(c.x - T.me.position.x, c.z - T.me.position.z); } }
LOCS.keystone.menChanged = v => { if (v === 'alone' && KG.vipW && !kgSnap()) KG.vipW = ''; };
