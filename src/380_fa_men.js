// ===================== 380 FARME BEACH: THE MEN (people on film: films/*.js, played by the same method as Bangkok's, see docs/notes/farme.md) =====================
// You sit in the chair; they come up the beach from the Leblon end, stand about, notice you, wander off again. Each man has his own small VP9 film and his own clock (WebCodecs, no <video>).
// A film is cut into parts (seg), each starting on a keyframe: idle, idle2, calm (loops), notice, come and away (one stride, loops), stop, leave (turns round).
// They are flat and filmed from the front, so they come nearly straight at the chair and go nearly straight away from it.
// f: the film. now: there when you sit down. first: seconds until he may turn up. stay: seconds he stays. sea: he walks up out of the water instead of along the sand (for the clips that are wet).
// A man without a 'come' film stays once he is there (nobody could take his place).
// lie: a scene that stays put at [x, z] (a towel); walk: side-on walkers who cross in front of you. low: how much of the picture's foot is towel, not body (it casts no shadow). flat: no long shadow at all (his would cross his neighbour's, and they flicker). wide: half the width of the dark patch under them, over half a metre.
// Ollie's own beach clips (30 Dec 2026), cut by tools/tex/bk_men.py with tools/tex/fa_men/cast.json.
const FA_CAST = [
  { n: 'thiago', f: 'fa-thiago', at: 'B', now: 1 }, { n: 'joao', f: 'fa-joao', at: 'D', now: 1 }, { n: 'marcelao', f: 'fa-marcelao', at: 'F', now: 1, stay: 62 }, { n: 'danilo', f: 'fa-danilo', at: 'E', now: 1, stay: 95 },
  { n: 'enzo', f: 'fa-enzo', at: 'A', first: 5 }, { n: 'bento', f: 'fa-bento', at: 'C', first: 22 }, { n: 'caio', f: 'fa-caio', at: 'B', first: 48 }, { n: 'rodrigo', f: 'fa-rodrigo', at: 'E', first: 70 },
  { n: 'towel', f: 'fa-towel', lie: [-4.3, -3.0], low: 0.34, wide: 2.0, flat: 1 }, { n: 'cream', f: 'fa-cream', lie: [5.2, -4.4], low: 0.4, wide: 2.0 }, { n: 'pair', f: 'fa-pair', walk: 1, first: 12, wide: 1.7 }];
// where a man can stand: spread by angle from your chair so nobody hides behind anybody, and clear of the camp, the writing in the sand and the cloth at the water's edge
const FA_AT = { A: [-1.55, -6.1], B: [1.35, -7.3], C: [-0.4, -11.2], D: [3.1, -6.3], E: [6.35, -8.0], F: [-4.5, -6.9] };
const FAM = { men: [], gaze: null, gazeT: 0, tick: 0, time: 0, next: 14, due: 1, fill: { value: new THREE.Vector4(4.6, 2.0, -8.6, 0) } };
// how many are out at once: the beach empties after the applause, and at the turn-down there is nobody but the two on the blanket
function faMenOut() { const h = ENV.hour; return (ENV.tdn || 0) > 0.5 || h > 20.6 || h < 8.5 ? 0 : h < 10.5 ? 3 : h > 19.7 ? 3 : renderer.xr.isPresenting ? 5 : 6; }
const FAM_VS = `attribute vec2 aUv; attribute float aP; uniform vec3 uSunDir; uniform float uTime; uniform float uGy[14], uLow, uWide, uFl; varying vec2 vUv; varying vec2 vA; varying vec2 vL; varying vec3 vF; varying vec3 vRt; varying vec3 vW; varying float vP;
void main(){ vec3 c = modelMatrix[3].xyz; vec2 d = cameraPosition.xz - c.xz; float l = max(length(d), 1e-3); vF = vec3(d.x / l, 0.0, d.y / l); vRt = vec3(vF.z, 0.0, -vF.x); vUv = uv; vA = aUv; vL = position.xy; vP = aP; vec3 p;
  if (aP < 0.5) p = c + vRt * position.x * uFl + vec3(0.0, position.y, 0.0);
  else if (aP < 1.5) { vec2 s = -normalize(uSunDir.xz + vec2(1e-4)); float L = min(1.0 / max(uSunDir.y / max(length(uSunDir.xz), 0.05), 0.02), 6.5); vec2 q = c.xz + vec2(s.y, -s.x) * position.x * uFl + s * max(position.y - uLow, 0.0) * L; int j = int(floor(aP * 100.0 + 0.5)) - 100; float y = uGy[0]; for (int i = 0; i < 13; i++) if (i == j) y = uGy[i]; p = vec3(q.x, y + 0.018, q.y); }
  else { vec2 q = c.xz + vRt.xz * position.x * uWide + vF.xz * (position.y - 0.07); p = vec3(q.x, uGy[13] + 0.014, q.y); }
  vW = p; p += normalize(cameraPosition - p) * (aP < 0.5 ? 0.18 : aP < 1.5 ? 0.11 : 0.14);     // drawn a hand nearer along the line of sight, so the sand's own bumps can't swallow them
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`;
const FAM_FS = `uniform sampler2D tMan; uniform float uK, uFaFr, uSh, uNt; uniform vec2 uPx, uM; uniform vec4 uBr, uFil; uniform vec3 uFaA, uFaS, uSunDir; varying vec2 vUv; varying vec2 vA; varying vec2 vL; varying vec3 vF; varying vec3 vRt; varying vec3 vW; varying float vP;
void main(){ float fade = uK;
  if (vP > 1.5) { vec2 q = vL / vec2(0.52, 0.22); float r = dot(q, q); if (r > 1.0) discard; gl_FragColor = vec4(0.10, 0.06, 0.055, 0.62 * pow(1.0 - r, 1.6) * fade); return; }
  if (vP > 0.5) { float y = max(vL.y, 0.0) / 1.9, a = texture2D(tMan, vA, 0.6 + 2.4 * y).g; a *= uSh * fade * (1.0 - 0.72 * y); if (a < 0.01) discard; gl_FragColor = vec4(0.10, 0.055, 0.06, a); return; }
  // he breathes and shifts his weight (uBr = breath, drift, how much, his middle; uM = picture widths and heights a metre)
  float hy = vL.y, ch = smoothstep(0.95, 1.25, hy) * (1.0 - smoothstep(1.42, 1.62, hy)), up = smoothstep(1.0, 1.5, hy);
  vec2 w = vec2(-(vL.x - uBr.w) * ch * 0.022 * uBr.x - 0.012 * uBr.y * smoothstep(0.1, 1.1, hy) * (1.0 - 0.45 * smoothstep(1.2, 1.7, hy)), -0.0065 * uBr.x * up) * uBr.z, q = vec2(w.x * uM.x, -w.y * uM.y), tU = vUv + q, tA = vA + q * 0.5;
  float m0 = texture2D(tMan, tA).g, a = clamp((m0 - 0.5) / max(fwidth(m0), 0.02) + 0.5, 0.0, 1.0) * fade; vec3 x = texture2D(tMan, tU).rgb;
  // the clips are studio-lit, oiled and orange already: opened up in the shadows and calmed in colour, or the beach's own warm light and the film curve on top burn them (30 Dec 2026)
  float gr = x.g / max(x.r, 0.04), sk = smoothstep(0.30, 0.45, gr) * (1.0 - smoothstep(0.74, 0.84, gr));      // skin, not trunks: those keep their colour
  x = pow(x, vec3(1.80)) * mix(vec3(1.0), vec3(1.05, 0.98, 1.0), sk); x = mix(vec3(dot(x, vec3(0.30, 0.59, 0.11))), x, mix(1.0, 0.90, sk) * mix(1.0, 0.82, uNt));
  float aL = texture2D(tMan, tA - vec2(uPx.x, 0.0), 2.5).g, aR = texture2D(tMan, tA + vec2(uPx.x, 0.0), 2.5).g, aU = texture2D(tMan, tA - vec2(0.0, uPx.y), 2.5).g; if (a < 0.02) discard;
  // rounded off from his own outline: the sun lights the side it is on, the sky the front of him, the sand his legs from below
  float sd = aL - aR; vec3 N = normalize(vF * 0.8 + vRt * sd * 1.3 + vec3(0.0, 0.16 + 0.5 * (1.0 - aU), 0.0)); vec3 V = normalize(vW - cameraPosition); vec3 S = normalize(uSunDir); float bk = dot(normalize(V.xz), normalize(S.xz + 1e-4)), edge = 1.0 - smoothstep(0.42, 0.97, min(aL, aR));
  float side = 0.5 + 0.5 * dot(vRt * sign(sd + 1e-4), S), fr = max(dot(N, S), 0.0);
  vec3 li = (uFaA * mix(1.34, 0.98, uNt) * (0.70 + 0.34 * N.y + 0.10 * smoothstep(1.2, 0.0, hy)) + uFaS * (0.13 + 0.60 * fr + 0.10 * (1.0 - smoothstep(0.0, 1.1, hy)))); vec3 c = x * mix(vec3(dot(li, vec3(0.30, 0.59, 0.11))), li, mix(0.62, 0.85, uNt));
  c += uFaS * (x * 0.80 + 0.045) * edge * smoothstep(-0.1, 0.85, bk) * mix(0.25, 1.0, side) * 0.80;
  // after dark: the seafront's lamps far behind you, and the bulbs over the camp
  { vec3 L = uFil.xyz - vW; float d2 = dot(L, L); c += x * vec3(1.0, 0.62, 0.32) * (uFaFr * 0.022 + uFil.w * (0.35 + 0.65 * max(dot(N, L) / sqrt(d2), 0.0)) / (1.0 + d2 * 0.16)); }
  gl_FragColor = vec4(c, a);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`;
const FAM_SEG = 12;      // rows of his shadow, close together at his feet
const famRow = j => Math.pow(j / FAM_SEG, 2);
function faManGeo(g, m, uv, al) { const P = [], U = [], A = [], K = [], I = [], v = (x, y, s, t, k) => { P.push(x, y, 0); U.push(lerp(uv[0], uv[2], s), lerp(uv[1], uv[3], t)); A.push(lerp(al[0], al[2], s), lerp(al[1], al[3], t)); K.push(k); }, quad = o => I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
  for (let j = 0; j <= FAM_SEG; j++) for (const s of [0, 1]) v(lerp(m[0], m[2], s), lerp(m[1], m[3], famRow(j)), s, 1 - famRow(j), 1 + j / 100); for (let j = 0; j < FAM_SEG; j++) quad(j * 2);
  { const o = P.length / 3; for (const [x, y] of [[-0.52, -0.22], [0.52, -0.22], [-0.52, 0.22], [0.52, 0.22]]) v(x, y, 0, 0, 2); quad(o); }     // after the shadow and nearer: these parts write depth, and the lower one would lose
  const o = P.length / 3; for (const t of [0, 1]) for (const s of [0, 1]) v(lerp(m[0], m[2], s), lerp(m[1], m[3], t), s, 1 - t, 0); quad(o);
  const S = (n, a, k) => { const q = g.attributes[n]; if (q) { q.array.set(a); q.needsUpdate = true; } else g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); }; S('position', P, 3); S('uv', U, 2); S('aUv', A, 2); S('aP', K, 1); if (!g.index) g.setIndex(I); }
function faMenBuild() { const K = FAM; K.shU = { value: 0 }; K.nt = { value: 0 };
  FA_CAST.filter(c => typeof FILM_FILES !== 'undefined' && FILM_FILES[c.f]).forEach((c, i) => { const g = new THREE.BufferGeometry(); faManGeo(g, [-0.5, 0, 0.5, 1.8], [0, 0, 1, 1], [0, 0, 1, 1]); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 14);
    const tex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, THREE.RGBAFormat); tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = true; tex.anisotropy = Math.min(4, MAXANISO); tex.needsUpdate = true;
    const U = Object.assign({}, SHU, FA.u, { tMan: { value: tex }, uK: { value: 0 }, uPx: { value: new THREE.Vector2() }, uBr: { value: new THREE.Vector4(0, 0, 1, 0) }, uM: { value: new THREE.Vector2() }, uGy: { value: new Array(14).fill(0) }, uFil: K.fill, uNt: K.nt, uSh: c.flat ? { value: 0 } : K.shU, uLow: { value: c.low || 0 }, uWide: { value: c.wide || 1 }, uFl: { value: 1 } });
    const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide, vertexShader: FAM_VS, fragmentShader: FAM_FS, extensions: { derivatives: true } }), o = new THREE.Mesh(g, mat); o.name = 'faman:' + c.n; o.userData.noEnv = true; scene.add(o);
    const M = { c, D: null, film: null, o, U, g, tex, i, spot: c.now ? c.at : null, x: 0, z: -60, st: c.now ? 'here' : c.lie ? 'lie' : c.walk ? 'walk' : 'off', dir: 1, s: -1, t: c.now ? c.stay || 40 + i * 14 : c.first, k: 0, cool: 5 + i * 2 }; if (c.now) [M.x, M.z] = FA_AT[c.at]; if (c.lie) [M.x, M.z] = c.lie;
    M.hit = hitBox('Say hello', M.x, -100, M.z, c.lie ? 1.9 : 0.8, c.lie ? 1.0 : 1.9, 0.5, 'faman:' + c.n); mat.addEventListener('dispose', () => { M.dead = true; if (M.film) M.film.close(); }); K.men.push(M); });
  // the films come once the beach is open: the men already standing there first, then the rest one by one
  const get = async M => { const D = await filmLoad(M.c.f); if (!D || M.dead) return; const m = D.m; faManGeo(M.g, m, D.uv, D.a); M.U.uPx.value.set(14 / D.w, 14 / D.h); M.U.uM.value.set((D.uv[2] - D.uv[0]) / (m[2] - m[0]), 1 / (m[3] - m[1])); M.U.uBr.value.w = (m[0] + m[2]) / 2; M.film = faFilm(D, M.tex); M.D = D; };
  (async () => { const now = K.men.filter(M => M.c.now), rest = K.men.filter(M => !M.c.now); await Promise.all(now.map(get)); for (const M of rest) { if (M.dead) return; await get(M); } K.all = true; })(); }
// one man's film: frames are fed a few ahead in the order he will need them; what comes out goes straight to his texture
function faFilm(D, tex) { const F = { ok: false, dead: false, seg: null, want: null, n: 0, adv: 0, i: -1, clk: 0, fed: 0, out: -1, plan: [], q: [] }; let dec = null, bytes = null, off = null; const cfg = { codec: 'vp09.00.31.08', codedWidth: D.w, codedHeight: D.h, optimizeForLatency: true };
  const up = src => { const gl = renderer.getContext(), p = renderer.properties.get(tex); if (!p.__webglTexture) renderer.initTexture(tex); if (!p.__webglTexture) return; renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, p.__webglTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); F.pic = true; };
  const drop = () => { for (const f of F.q) f.close(); F.q.length = 0; };
  let fs = null, fi = 0;                               // the part and frame being fed
  F.close = () => { F.dead = true; drop(); try { if (dec && dec.state !== 'closed') dec.close(); } catch (e) { } dec = null; bytes = null; try { tex.dispose(); } catch (e) { } };
  const im = new Image(); im.onload = () => { if (!F.dead && !F.pic) up(im); }; im.src = 'data:image/webp;base64,' + D.still;
  F.play = (s, n) => { F.next = s; F.n = n || 0; };    // n: whole strides before he comes to a halt
  F.sleep = () => { drop(); try { if (dec && dec.state !== 'closed') dec.close(); } catch (e) { } dec = null; F.next = F.want = F.seg = null; fs = null; };      // gone: his decoder is free for someone else
  const reset = () => { drop(); if (dec.state !== 'closed') { dec.reset(); dec.configure(cfg); } F.clk = F.fed; F.out = F.fed - 1; F.plan.length = 0; };
  const start = () => { dec = new VideoDecoder({ output: f => { if (F.dead) return f.close(); F.q.push(f); }, error: e => { F.why = String(e); F.ok = false; drop(); F.err = (F.err || 0) + 1; if (F.err < 4 && !F.dead) setTimeout(() => { try { start(); F.play(F.seg && D.seg[F.seg] ? F.seg : Object.keys(D.seg)[0]); F.ok = true; } catch (x) { } }, 500); } }); dec.configure(cfg); };
  if (typeof VideoDecoder === 'undefined') F.why = 'no WebCodecs'; else VideoDecoder.isConfigSupported(cfg).then(r => { if (F.dead) return; if (!r.supported) { F.why = 'VP9 not supported'; return; } const s = atob(D.data); bytes = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i); off = [0]; for (const l of D.len) off.push(off[off.length - 1] + l); start(); F.ok = true; }).catch(e => { F.why = String(e); });
  const S = D.seg, rest = S.calm ? 'calm' : 'idle'; let still = 1;       // between sips he just stands for a few breaths
  const after = s => s === 'come' ? 'come' : s === 'leave' || s === 'away' ? 'away' : s === 'calm' && S.idle && --still <= 0 ? (S.idle2 && Math.random() < 0.5 ? 'idle2' : 'idle') : (s !== 'calm' && (still = 1 + Math.floor(Math.random() * 2)), rest);
  F.waits = () => F.seg === 'idle' || F.seg === 'idle2' || F.seg === 'calm'; F.rest = rest;
  F.step = dt => { if (F.ok && !F.dead && !dec && F.next) start(); if (!F.ok || F.dead || !dec || dec.state !== 'configured') return;
    if (F.next) { reset(); fs = F.next; fi = S[fs][0]; F.next = null; F.seg = fs; } if (!fs) return;
    if (F.out >= F.clk - 3) { F.adv += dt * D.fps; F.clk += dt * D.fps; }       // a slow decoder holds him back rather than making him jump
    let last = null; while (F.q.length && Math.round(F.q[0].timestamp / 1e4) <= F.clk) { if (last) last.close(); last = F.q.shift(); }
    if (last) { const a = Math.round(last.timestamp / 1e4); F.out = a; if (!F.lazy || (F.odd = !F.odd)) up(last); last.close(); while (F.plan.length && F.plan[0][0] < a) F.plan.shift(); if (F.plan.length) { F.seg = F.plan[0][1]; F.i = F.plan[0][2]; } }
    let c = 0; while (F.fed <= F.clk + 5 && dec.decodeQueueSize < 8 && c++ < 6) {
      if (fs === 'come' && S.stop && (fi === S.come[0] + (D.exit || 0) || !D.exit && fi === S.come[1]) && F.n-- <= 0) { fs = 'stop'; fi = S.stop[0]; }
      if (fi >= S[fs][1]) { const w = F.want && S[F.want] && fs !== 'come' && fs !== 'stop' ? F.want : after(fs); if (w === F.want) F.want = null; fs = S[w] ? w : fs; fi = S[fs][0]; }
      else if (F.want && S[F.want] && ((fs === 'idle' && D.ex.includes(fi - S.idle[0])) || (fs === 'calm' && D.exc.includes(fi - S.calm[0])))) { fs = F.want; F.want = null; fi = S[fs][0]; }
      F.plan.push([F.fed, fs, fi - S[fs][0]]); dec.decode(new EncodedVideoChunk({ type: fi === S[fs][0] ? 'key' : 'delta', timestamp: F.fed * 1e4, data: bytes.subarray(off[fi], off[fi + 1]) })); F.fed++; fi++; } };
  return F; }
// the line between his place and the far end of the beach (or the sea): [x, z, metres from his place]. The part near you points straight at your chair, since he is flat
function faPath(at, sea) { const P = [], n = 100, r = Math.hypot(at[0], at[1]), k = sea ? 3 : 10, b = [at[0] + at[0] / r * k, at[1] + at[1] / r * k], e = sea ? [faXs(at[1] - 9) - 13, at[1] - 9] : [at[0] * 1.5 + rnd(-1.5, 1.5), -46]; let l = 0; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, x = u * u * at[0] + 2 * u * t * b[0] + t * t * e[0], z = u * u * at[1] + 2 * u * t * b[1] + t * t * e[1]; if (i) l += Math.hypot(x - P[i - 1][0], z - P[i - 1][1]); P.push([x, z, l]); } return P; }
function faOnPath(P, s) { let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P[m][2] <= s) a = m; else b = m; } const u = clamp((s - P[a][2]) / (P[b][2] - P[a][2]), 0, 1); return [lerp(P[a][0], P[b][0], u), lerp(P[a][1], P[b][1], u)]; }
// he sets off so that his last whole stride ends where he slows down, and moves only as fast as his film runs: his feet stay where they land
function faSetOff(M) { const D = M.D, v = D.v.come / D.fps, p = D.seg.come[1] - D.seg.come[0], ex = D.exit || 0, st = D.seg.stop ? D.seg.stop[1] - D.seg.stop[0] : 1; M.P = faPath(FA_AT[M.spot], M.c.sea); M.slow = v * st * 0.34; const L = Math.min(M.P[M.P.length - 1][2], M.c.sea ? 99 : 34), n = Math.max(1, Math.floor((L - M.slow - ex * v) / (p * v))); M.s = M.slow + (n * p + ex) * v; M.st = 'come'; M.oz = 0; M.halt = 0; [M.x, M.z] = faOnPath(M.P, M.s); M.film.play('come', n); }
function faNotice(M, tap) { if (M.cool > 0 || M.going || !M.film || !M.film.waits()) return false; if (!M.D.seg.notice) { if (tap) { M.film.want = 'idle'; faPsiu(M); } return false; } M.film.want = 'notice'; M.cool = 13; if (tap || Math.random() < 0.4) faPsiu(M); return true; }
// "psiu": how you get somebody's attention in Rio
function faPsiu(M) { const c = FAS.c; if (!c || menMode() === 'alone') return; const t = c.currentTime + 0.7, p = [M.x, 1.65, M.z]; faNoise(t, p, 0.05, 'bandpass', 5200, 1.6, 0.012, 0.16, FAS.beach, 3); faVoice(t + 0.13, p, 0.035, [[165, 0.07, 300, 2100], [128, 0.13, 330, 850]]); }
// the couple hand in hand: filmed from the side, so they go round you on a wide bend, out of the wash and off between the umbrellas; next time the other way
const FA_BEND = (() => { const P = [], K = [[-104, 13.6], [-60, 13], [-20, 13], [5, 13.2], [20, 15.6], [32, 19.5], [40, 23], [50, 32]]; let l = 0; for (let i = 0; i < K.length - 1; i++) for (let j = 0; j < 12; j++) { const t = j / 12, a = lerp(K[i][0], K[i + 1][0], t) * Math.PI / 180, r = lerp(K[i][1], K[i + 1][1], t), x = Math.sin(a) * r, z = -Math.cos(a) * r; if (P.length) l += Math.hypot(x - P[P.length - 1][0], z - P[P.length - 1][1]); P.push([x, z, l]); } return P; })();
function faManTap(n) { const M = FAM.men.find(m => m.c.n === n); if (!M || !M.D) return; M.cool = 0; faNotice(M, true); }
// the sand under his shadow, row by row (the beach round your chair is all dents, and a flat shadow sinks into them)
function faManGround(M) { const G = M.U.uGy.value, d = SHU.uSunDir.value, h = Math.max(Math.hypot(d.x, d.z), 1e-4), sx = -d.x / h, sz = -d.z / h, L = Math.min(1 / Math.max(d.y / Math.max(h, 0.05), 0.02), 6.5), m = M.D.m; for (let j = 0; j <= FAM_SEG; j++) { const y = Math.max(lerp(m[1], m[3], famRow(j)) - (M.c.low || 0), 0) * L, x = M.x + sx * y, z = M.z + sz * y; let t = -9; for (const k of [-0.22, 0, 0.22]) t = Math.max(t, faYd(x + sz * k, z - sx * k)); G[j] = t; } G[13] = Math.max(faYd(M.x - 0.25, M.z), faYd(M.x + 0.25, M.z), faYd(M.x, M.z + 0.15)); M.gy = 1; }
function faStepAside(M, p, cx, cz, dt) { const dx = p[0] + (M.oz || 0) - cx, dz = p[1] - cz, near = Math.abs(dz) < 2.4 && Math.abs(dx) < 0.95; M.oz = near ? clamp((M.oz || 0) + (dx >= 0 ? 1 : -1) * dt * 0.7, -1.4, 1.4) : (M.oz || 0) * Math.max(0, 1 - dt * 0.5); }     // somebody is standing in his way
function faMenUpdate(dt) { const K = FAM; if (!K.men.length) return; const e = camera.matrixWorld.elements, cx = e[12], cy = e[13], cz = e[14], fx = -e[8], fy = -e[9], fz = -e[10], rock = cz > 400; K.tick++; K.time += dt; let best = null, bA = 0.985; const warm = K.tick < 6;
  const el = ENV.el; K.shU.value = 0.66 * sstep(0.3, 3.0, el) * (1 - 0.6 * ENV.dark); K.nt.value = sstep(-1, -8, el); K.fill.value.w = 0.62 * (FA.on.stall || 0);
  if (rock && !warm) { for (const M of K.men) M.o.visible = false; return; }
  const max = faMenOut(), men = K.men.filter(M => M.c.at), day = !((ENV.tdn || 0) > 0.5 || ENV.hour > 19.75 || ENV.hour < 9), out = men.filter(M => M.st !== 'off' && !M.going && M.st !== 'leave'), free = Object.keys(FA_AT).filter(k => !K.men.some(M => M.spot === k));
  if ((K.due -= dt) < 0) { K.due = 1; const L = free.length && men.filter(M => M.st !== 'off').length < Math.max(max, 0) + 1 && out.length < max ? men.filter(M => M.st === 'off' && M.t < 0 && M.film && M.film.ok) : [];
    if (L.length) { const M = L.reduce((a, b) => b.t < a.t ? b : a); if (M.D.seg.come) { M.spot = free.includes(M.c.at) ? M.c.at : free[Math.floor(Math.random() * free.length)]; faSetOff(M); K.due = rnd(6, 14); } else { const at = FA_AT[free.includes(M.c.at) ? M.c.at : free[0]], dx = at[0] - cx, dz = at[1] - cz, l = Math.hypot(dx, dz); if ((dx * fx + dz * fz) / l < 0.2) { M.spot = free.includes(M.c.at) ? M.c.at : free[0]; [M.x, M.z] = at; M.oz = 0; M.st = 'here'; M.t = rnd(60, 110); M.film.play(M.film.rest); } } } }
  for (const M of K.men) { if (!M.D) { M.o.visible = warm; if (M.st === 'off') M.t -= dt; continue; } const S = M.D.seg, v = M.D.v, f = M.film; let kT = 1; M.cool -= dt;
    const dx = M.x - cx, dz = M.z - cz, l = Math.max(Math.hypot(dx, dz), 0.01), dy = 1.35 - cy, dot = (dx * fx + dy * fy + dz * fz) / Math.hypot(l, dy), seen = dot > 0.35 || l < 1;
    if (M.st === 'off') { kT = 0; M.k = 0; M.t -= dt; }
    else if (M.st === 'come') { const v1 = v.come / M.D.fps; if (f.seg === 'come') M.s = Math.max(M.slow * 0.6, M.s - f.adv * v1); else if (f.seg === 'stop') { if (!M.halt) M.halt = Math.max(M.s, 1e-3); const n = S.stop[1] - S.stop[0], u = clamp(f.i / (n * 0.7), 0, 1); M.s = M.halt * (1 - u) * (1 - u); }
      const p = faOnPath(M.P, M.s); faStepAside(M, p, cx, cz, dt); M.x = p[0] + M.oz; M.z = p[1]; if (f.waits() && !f.next && (M.halt || !S.stop)) { M.st = 'here'; M.t = M.c.stay || rnd(50, 100); } }
    else if (M.st === 'here') { if (!f.seg && f.ok && !f.next) f.play(f.rest); const over = out.length > max && out[out.length - 1] === M; if (f.ok) { M.t -= dt; if (over) M.t = Math.min(M.t, 3); if (M.t < 0) { if (S.leave && (S.come || over)) { if (!M.going) { f.want = 'leave'; M.going = true; } if (f.seg === 'leave' || f.seg === 'away') { M.st = 'leave'; M.going = false; M.P = faPath(FA_AT[M.spot]); M.s = 0; } } else if (over && !seen) { M.st = 'off'; M.spot = null; M.t = 60; f.sleep(); kT = 0; } } } }
    else if (M.st === 'leave') { const go = M.D.go || 40, u = f.seg === 'away' ? 1 : clamp((f.i - go) / 14, 0, 1); M.s += v.away / M.D.fps * f.adv * u; const p = faOnPath(M.P, M.s); faStepAside(M, p, cx, cz, dt); M.x = p[0] + M.oz; M.z = p[1]; if (M.spot && M.s > 2) M.spot = null; if (M.s > 34) kT = 0; if (M.s > 36.5) { M.st = 'off'; M.t = rnd(25, 60); f.sleep(); } }
    else if (M.st === 'lie') { if (M.on === undefined || !seen) M.on = day; if (M.on) { if (!f.seg && f.ok && !f.next) f.play(f.rest); } else { kT = 0; if (M.k <= 0 && f.seg) f.sleep(); } }
    else if (M.st === 'walk') { const L = FA_BEND[FA_BEND.length - 1][2]; if (M.s < 0) { kT = 0; M.k = 0; M.t -= dt; if (M.t < 0 && day && f.ok) { M.s = 0; M.U.uFl.value = M.dir; f.play('come', 1e6); } }
      else { M.s += v.come / M.D.fps * f.adv; [M.x, M.z] = faOnPath(FA_BEND, M.dir > 0 ? M.s : L - M.s); if (M.s > L - 1.2) kT = 0; if (M.s >= L) { M.s = -1; M.dir = -M.dir; M.t = rnd(45, 100); f.sleep(); } } }
    // his weight in the sand when he passes close
    if (FAS.c && l < 9 && (f.seg === 'come' || f.seg === 'away') && f.adv > 0) { const h = Math.floor(f.i / (S[f.seg][1] - S[f.seg][0]) * 2); if (h !== M.foot) { M.foot = h; faNoise(FAS.c.currentTime + 0.02, [M.x, 0.05, M.z], 0.05, 'bandpass', 900, 0.7, 0.03, 0.13, FAS.beach, 2); } }
    f.lazy = l > 13 || f.seg === 'calm';      // far off, or only breathing: every other picture will do (each one is copied to the graphics chip)
    f.adv = 0; { const T = K.time, q = T * 1.55 + M.i * 1.9, B = M.U.uBr.value; B.x = Math.sin(q) + 0.25 * Math.sin(2 * q + 0.6); B.y = Math.sin(T * 0.41 + M.i * 2.3) + 0.5 * Math.sin(T * 0.73 + M.i); B.z += clamp((f.waits() && !M.c.lie ? 1 : 0) - B.z, -dt * 2, dt * 0.8); }
    M.k += clamp(kT - M.k, -dt * 2.5, dt * 1.2); const near = M.st === 'here' ? sstep(0.9, 1.4, l) : sstep(0.6, 1.1, l); M.U.uK.value = f.pic ? M.k * near : 0; M.o.visible = M.U.uK.value > 0.01 || warm;
    { const rx = -dz / l * 0.16, rz = dx / l * 0.16, y = Math.min(faYd(M.x + rx, M.z + rz), faYd(M.x - rx, M.z - rz)); M.y = M.y === undefined || M.st === 'off' || M.st === 'walk' && M.s <= 0.3 ? y : M.y + (y - M.y) * Math.min(1, dt * 6); M.o.position.set(M.x, M.y - 0.035, M.z); }
    if (M.o.visible && (K.tick % 3 === M.i % 3 || !M.gy)) faManGround(M);
    if (f.next || (M.st !== 'off' && (seen || M.st !== 'here' && M.st !== 'lie'))) f.step(dt);
    M.hit.position.set(M.x, M.o.visible ? (M.c.lie ? 0.5 : 1.0) : -100, M.z); M.hit.updateMatrixWorld();
    if (M.o.visible && l < 13 && dot > bA) { bA = dot; best = M; } }
  // you look at him for a moment: he notices. And now and then one of them looks over first
  if (best !== K.gaze) { K.gaze = best; K.gazeT = 0; } else if (best) { K.gazeT += dt; if (K.gazeT > 1.1 && menMode() !== 'alone' && faNotice(best)) K.gazeT = -6; }
  K.next -= dt; if (K.next < 0) { K.next = rnd(16, 32); const L = menMode() !== 'over' ? [] : K.men.filter(M => (M.st === 'here' || M.st === 'lie') && M.D && M.D.seg.notice && M.cool <= -22); if (L.length) faNotice(L[Math.floor(Math.random() * L.length)]); } }
