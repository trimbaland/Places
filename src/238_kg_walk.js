// ===================== 238 KEYSTONE GYM: THE WALK, AND FOUR MORE WHO COME OVER (Ollie's third pack of clips, 24 Dec 2026) =====================
// Marcus and Finn really walk: eight slow steps down the gym, one every two beats, each heel landing with the kick, through three pools of light; the last step is the drop.
// Then he stands there. When the lamps die again his steps go past you and stop just behind your chair.
const KG_WN = 8, KG_WL = 0.66, KG_WB = 2 * 60 / 122, KG_WT = KG_WN * KG_WB, KG_WHOLD = 6.4;
KG.wkA = null; KG.wkU = -1; KG.wkX = -1; KG.wkS = 0;
const kgWalker = () => !!(KG.vipK && KG_VIP[KG.vipK].walk);
const kgWkZ = x => { const z1 = kgVipZ() - 0.02; return z1 - (KG_WN - x) * KG_WL; };
// how many steps he has taken: from the music's own clock when it plays, so heel and kick stay together
function kgWalkX() { if (kgSnap()) return clamp(((KG.qaVu === undefined ? 99 : KG.qaVu) - 0.6) / KG_WB, -1, KG_WN); if (KG.dropped) return KG_WN; if (KG.wkA) return clamp((KGS.c.currentTime - KG.wkA) / KG_WB, -1, KG_WN); return KG.wkU < 0 ? -1 : clamp((KG.vipU - KG.wkU) / KG_WB, -1, KG_WN); }
function kgWalkStart(at) { KG.wkA = at || null; KG.wkU = at ? -1 : KG.vipU; const S = KGS; if (!S.c || !SND.on) return; const c = S.c, t = at || c.currentTime + 0.02, z1 = kgWkZ(KG_WN);
  for (let i = 1; i <= KG_WN; i++) { const p = kgPan(0.1, 0.05, z1 - (KG_WN - i) * KG_WL, 1.7, 0.3), a = t + i * KG_WB, v = 0.30 + 0.035 * i; kgHit(a, v, 96, 1.1, 0.11, p); kgHit(a + 0.014, v * 0.24, KG.vipK === 'finn' ? 900 : 520, 0.8, 0.06, p); }
  if (at) { const lp = c.createBiquadFilter(), g = c.createGain(); lp.type = 'lowpass'; lp.Q.value = 5; lp.frequency.setValueAtTime(160, t); lp.frequency.exponentialRampToValueAtTime(4200, t + KG_WT); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.012, t + KG_WT * 0.4); g.gain.linearRampToValueAtTime(0.05, t + KG_WT * 0.96); g.gain.linearRampToValueAtTime(0, t + KG_WT + 0.05); for (const m of [57, 64, 69]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(kgHz(m - 12), t); o.frequency.setValueAtTime(kgHz(m - 12), t + KG_WT * 0.5); o.frequency.exponentialRampToValueAtTime(kgHz(m), t + KG_WT); o.connect(lp); o.start(t); o.stop(t + KG_WT + 0.1); } lp.connect(g); g.connect(S.box.in); } }
// every frame while he walks, and while he stands there
function kgWalkStep(dt) { if (!kgWalker()) { KG.wkX = -1; return; } const P = KGM.mesh['v_' + KG.vipK], sn = kgSnap(), x = KG.wkX = kgWalkX(), d = sn ? Math.max(0, KG.vipU - 0.6 - KG_WT) : KG.dropped ? KG.vipU - KG.vipD : 0, hs = P.M.hs[0];
  const plant = 0.10 * (1 - Math.exp(-2.6 * d)), idle = d > 0 ? 0.022 * Math.sin(d * 0.9) * sstep(0.4, 1.6, d) : 0, ph = hs + Math.max(0, x) / 2 + plant + idle; P.wph = ph - Math.floor(ph);
  kgVipPut(kgWkZ(Math.max(0, x)) + plant * KG_WL * 0.9, x < KG_WN); const cp = camera.position; P.U.uBend.value = clamp((cp.z - P.z) / Math.max(0.5, cp.y), 0.5, 5); kgFrame(P, P.wph * (P.M.n - 1));
  if (!sn && !KG.wkA && KG.wkU < 0) { const house = KGS.c && SND.on && KGS.mode === 'house' && (KGS.c.state === 'running' || KGS.c.startRendering); if (!house && KG.vipU > 0.7 || KG.vipU > 4) kgWalkStart(0); } }
// three lamps he walks through, then the one that finds him
const kgPool = x => { let v = 0; for (const c of [2, 4, 6]) v = Math.max(v, Math.exp(-Math.pow((x - c - 0.12) / 0.62, 2))); return 0.62 * v * sstep(0.2, 1.4, x) + 0.05 * sstep(1, 7, x); };
// he goes, and in the dark he walks right past you and stops behind the chair
function kgPass() { const S = KGS; if (!S.c || !SND.on) return; const c = camera.position, t = S.c.currentTime + 0.1, z1 = kgWkZ(KG_WN); for (let i = 0; i < 5; i++) { const u = i / 4, p = kgPan(lerp(0.2, c.x + 0.62, Math.min(1, u * 1.6)), 0.05, lerp(z1 + 0.4, c.z + 0.75, u), 1.2, 0.25); kgHit(t + i * 0.62, 0.4, 96, 1.1, 0.11, p); kgHit(t + i * 0.62 + 0.014, 0.08, 560, 0.8, 0.06, p); }
  const a = t + 5 * 0.62 + 0.25, b = S.c.createBufferSource(), f = S.c.createBiquadFilter(), g = S.c.createGain(); b.buffer = SND.pink; f.type = 'bandpass'; f.Q.value = 0.9; f.frequency.setValueAtTime(1500, a); f.frequency.linearRampToValueAtTime(700, a + 1.1); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(0.10, a + 0.16); g.gain.exponentialRampToValueAtTime(1e-4, a + 1.25); b.connect(f); f.connect(g); g.connect(kgPan(c.x + 0.22, c.y + 0.12, c.z + 0.32, 0.5, 0.06)); b.start(a, 0.7); b.stop(a + 1.3); }
// the small noises of the new acts: cloth, oil, two men who will not give in, and what the room makes of a wink
function kgActSnd2(P, a, b) { const x = f => a < f && b >= f, t = KGS.c.currentTime + 0.05, at = (y, r) => kgPan(P.x, y, P.z, r || 1.6, 0.2);
  if (P.sheet === 'tane_v') { if (x(6)) kgHit(t, 0.05, 1500, 0.5, 0.22, at(1.4)); if (x(11)) kgHit(t, 0.06, 2300, 0.5, 0.3, at(1.8)); if (x(17)) { kgHit(t, 0.07, 700, 0.6, 0.12, at(1.6)); kgCheer(false); if (P.o.grp === 'vip') kgWolf(t + 0.5, 0.045, [2.4, 1.7, -2.2]); } }
  else if (P.sheet === 'kwame_v') { if (x(5)) kgBreath([P.x, 1.5, P.z + 0.3], 0.12, true); if (x(12.6)) kgWolf(t + 0.35, 0.04, [-2.6, 1.7, -1.6]); }
  else if (P.sheet === 'arjun_v') { if (x(3) || x(9)) kgHit(t, 0.03, 1900, 0.45, 0.45, at(1.3)); if (x(22)) kgWolf(t + 0.2, 0.035, [2.4, 1.7, -2.2]); }
  else if (P.sheet === 'oil') { if (x(2) || x(6) || x(11)) kgHit(t, 0.022, 1300, 0.7, 0.5, at(1.45, 1.3)); if (x(8) && Math.random() < 0.4) kgBreath([P.x, 1.6, P.z], 0.06, true); }
  else if (P.sheet === 'duel') { if (x(2) || x(5) || x(9)) { kgBreath([P.x, 1.5, P.z], 0.13, true); kgWhoop(t, 0.05, 105 + Math.random() * 30, false); } if (x(12) && Math.random() < 0.6) kgWhoop(t, 0.08, 150, true); } }
