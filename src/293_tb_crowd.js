// ===================== 293 TROMBETA BATH: THE PATRONS (Ollie's six Grok clips, cut out and lit by the room's own lights) =====================
// One film holds all six (294: VP9, 32 beats round, 10 frames a beat; colour on top, the cut-out mask at half size below). It is decoded frame by frame with WebCodecs on the
// show's own beat clock: no <video>, so it can't drift from the music and never takes the sound away from an audiobook. Beat 0 of the film is where the drop lands.
// They are flat: each turns about his own axis to face you and fades out if you walk right up to him. Keep them 3 m or more from the seats (the barman is the exception).
const TB_PATRONS = [
  { n: 'dj', p: [6.94, 0, 4.62], bob: 1 }, { n: 'barman', p: [8.85, 0, 0.72] }, { n: 'curls', p: [8.75, 0, 3.55] },
  { n: 'bear', p: [9.55, 0, 2.4] }, { n: 'glass', p: [11.5, 0.6, 4.88] }, { n: 'pair', p: [10.45, 0, 0.62] }];
const TB_PATU = { tPat: { value: null }, uPatOn: { value: 1 }, uPatB: { value: 0 } };
function tbCrowdOn() { try { return localStorage.getItem('tb-patrons') !== '0'; } catch (e) { return true; } }
function tbCrowdBuild() { if (typeof TB_FILM === 'undefined') return; const D = TB_FILM, pos = [], uv = [], ua = [], c = [], s = [], ix = [];
  TB_PATRONS.forEach((q, i) => { const r = D.r[q.n], m = r.m; [[0, 1], [2, 1], [2, 3], [0, 3]].forEach(([a, b]) => { pos.push(m[a], m[b], 0); uv.push(r.uv[a], r.uv[b === 1 ? 3 : 1]); ua.push(r.a[a], r.a[b === 1 ? 3 : 1]); c.push(...q.p); s.push(q.bob ? 1 : 0); }); ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  const g = new THREE.BufferGeometry(), A = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); A('position', pos, 3); A('uv', uv, 2); A('aUv', ua, 2); A('aC', c, 3); A('aB', s, 1); A('aV', s.map(() => 1), 1); g.setIndex(ix);
  const tex = new THREE.DataTexture(null, D.w, D.h, THREE.RGBAFormat); tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = true; tex.anisotropy = 2; tex.needsUpdate = true; TB_PATU.tPat.value = tex;
  const m = tbShaderM({ uniforms: TB_PATU, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aC; attribute vec2 aUv; attribute float aB; attribute float aV; uniform float uPatOn; uniform float uPatB; varying vec3 vP; varying vec3 vF; varying vec3 vRt; varying vec2 vUv; varying vec2 vA; varying float vH; varying float vNear;
void main(){ vec2 d = cameraPosition.xz - aC.xz; float l = max(length(d), 1e-3); vec3 F = vec3(d.x / l, 0.0, d.y / l), Rt = vec3(F.z, 0.0, -F.x); vNear = uPatOn * aV * smoothstep(0.95, 1.4, l); float k = step(0.004, vNear);
  vec3 q = aC + (Rt * position.x + vec3(0.0, position.y - aB * uPatB, 0.0)) * k; vP = q; vF = F; vRt = Rt; vUv = uv; vA = aUv; vH = position.y; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); }`,
    fragmentShader: `#include <common>
#include <dithering_pars_fragment>
uniform float uTime; uniform sampler2D tPat; varying vec3 vP; varying vec3 vF; varying vec3 vRt; varying vec2 vUv; varying vec2 vA; varying float vH; varying float vNear;
` + GLSL_TBU + `void main(){ float m0 = texture2D(tPat, vA).g, a = clamp((m0 - 0.5) / max(fwidth(m0), 1e-3) + 0.5, 0.0, 1.0); vec3 t = texture2D(tPat, vUv).rgb; vec2 e = vec2(0.0068, 0.0); if (a <= 0.02) discard;
  float aL = textureLod(tPat, vA - e, 3.5).g, aR = textureLod(tPat, vA + e, 3.5).g, aU = textureLod(tPat, vA - vec2(0.0, 0.013), 3.5).g;
  // the body is rounded off from its own outline, so light from the left lights the left; light from behind catches the edge
  vec3 N = normalize(vF * 0.75 + vRt * (aL - aR) * 1.7 + vec3(0.0, 0.12 + 0.5 * (1.0 - aU), 0.0)), D, S, B = vec3(0.0); tbRoomL(vP, N, N, 1.0, false, D, S);
  vec3 al = pow(t, vec3(2.2)); float edge = smoothstep(0.98, 0.45, min(aL, aR));
  if (edge > 0.02) for (int i = 0; i < 10; i++) { vec3 L = TBa[i] + TBb[i] * 0.5 - vP; float q = dot(L, L); B += uTbC[i] * max(dot(vRt * sign(aL - aR) * 0.75 - vF * 0.6, L) * inversesqrt(q), 0.0) / (q * 0.5 + 0.3); }   // the tubes behind him
  vec3 c = al * (D * 1.15 + uTbZ.rgb * 1.6 + vec3(0.10, 0.055, 0.035)) * mix(0.55, 1.0, smoothstep(0.0, 0.5, vH)) + (0.05 + al * 0.6) * B * edge * 1.3;
  float pk = max(c.r, max(c.g, c.b)); c *= pk > 0.36 ? (0.36 + 0.16 * (1.0 - exp(-(pk - 0.36) / 0.16))) / pk : 1.0;   // a beam across a white towel stays cloth
  tbPost(c, vP); gl_FragColor = vec4(c, a * vNear);` + TB_OUT });
  m.alphaToCoverage = true; m.extensions = { derivatives: true, shaderTextureLOD: true }; const o = tbAdd(new THREE.Mesh(g, m), 'tbH:patrons', 0); o.frustumCulled = false; TB.pat = o;
  // a soft contact shade under the feet, or they float
  const sg = TB_PATRONS.map(q => { const pl = new THREE.PlaneGeometry(q.n === 'pair' ? 1.15 : 0.82, 0.6); pl.rotateX(-PI / 2); pl.rotateY(Math.atan2(15 - q.p[0], 2.75 - q.p[2])); pl.translate(q.p[0], q.p[1] + 0.008, q.p[2]); return pl; });
  TB.patSh = tbAdd(new THREE.Mesh(mergeGeos(sg), new THREE.ShaderMaterial({ uniforms: TB_PATU, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uPatOn; varying vec2 vUv; void main(){ vec2 d = vUv * 2.0 - 1.0; float r = dot(d, d); gl_FragColor = vec4(0.0, 0.0, 0.0, 0.6 * uPatOn * pow(max(1.0 - r, 0.0), 1.6)); }' })), 'tbH:patshade', 1);
  const film = tbFilmDecoder(D, tex); TB.patF = film; m.addEventListener('dispose', () => film.close());
  TB.patHit = [hitBox('The man with the drink', 11.5, 1.55, 4.88, 0.6, 1.8, 0.6, 'tbCheers'), hitBox('The barman', 8.85, 1.45, 0.72, 0.55, 0.7, 0.4, 'tbShake')].map(h => [h, h.position.y]); tbCrowdSet(tbCrowdOn(), true); }
// the film: chunks go in a few frames ahead of the beat, pictures come out as VideoFrames and go straight to the texture; a jump in the song (the red button) restarts at a keyframe, one every bar
function tbFilmDecoder(D, tex) { const F = { ok: false, dead: false, shown: -1, abs: -1, fed: 0, q: [], stuck: 0, n: D.n }; let dec = null, bytes = null, off = null; const cfg = { codec: 'vp09.00.40.08', codedWidth: D.w, codedHeight: D.h, optimizeForLatency: true };
  const up = src => { const gl = renderer.getContext(), p = renderer.properties.get(tex); if (!p.__webglTexture) renderer.initTexture(tex); if (!p.__webglTexture) return; renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, p.__webglTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); };
  const drop = () => { for (const f of F.q) f.close(); F.q.length = 0; };
  F.close = () => { F.dead = true; drop(); try { if (dec && dec.state !== 'closed') dec.close(); } catch (e) { } dec = null; bytes = null; try { tex.dispose(); } catch (e) { } };
  const im = new Image(); im.onload = () => { if (!F.dead && F.shown < 0) up(im); }; im.src = 'data:image/webp;base64,' + D.still;     // the first picture at once, and all there is on a browser without WebCodecs
  F.why = 'no WebCodecs'; if (typeof VideoDecoder === 'undefined') return F;
  const start = () => { dec = new VideoDecoder({ output: f => { if (F.dead) return f.close(); F.q.push(f); F.stuck = 0; }, error: e => { F.why = String(e); F.ok = false; drop(); F.err = (F.err || 0) + 1; if (F.err < 3 && !F.dead) setTimeout(() => { try { start(); F.ok = true; F.go = false; } catch (x) { } }, 400); } }); dec.configure(cfg); };
  VideoDecoder.isConfigSupported(cfg).then(r => { if (F.dead) return; if (!r.supported) { F.why = 'VP9 not supported'; return; } const s = atob(D.data); bytes = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i); D.data = null; off = [0]; for (const l of D.len) off.push(off[off.length - 1] + l); start(); F.ok = true; F.why = ''; }).catch(e => { F.why = String(e); });
  // want: which frame of the film the beat is on
  F.step = (want, dt) => { if (!F.ok || F.dead || !dec || dec.state !== 'configured') return; let d = F.go ? ((want - F.abs) % D.n + D.n) % D.n : 999; if (F.go && d > D.n - 6) d = 0;
    if (!F.go || (d > 34 && !F.seek)) { F.go = true; const k = Math.floor(want / D.key) * D.key; dec.reset(); dec.configure(cfg); drop(); F.fed = k; F.abs = k - 1; F.seek = true; d = want - F.abs; }
    const to = F.abs + d; let last = null; while (F.q.length && Math.round(F.q[0].timestamp / 1e4) <= to) { if (last) last.close(); last = F.q.shift(); }
    if (last) { const a = Math.round(last.timestamp / 1e4); if (!F.seek || a >= to - 2) { up(last); F.shown = a % D.n; F.seek = false; } F.abs = a; last.close(); }
    F.stuck += dt; const ahead = F.stuck > 0.3 ? 12 : 5; let c = 0; while (F.fed <= to + ahead && dec.decodeQueueSize < 10 && c++ < 12) { const i = F.fed % D.n; dec.decode(new EncodedVideoChunk({ type: i % D.key === 0 ? 'key' : 'delta', timestamp: F.fed * 1e4, data: bytes.subarray(off[i], off[i + 1]) })); F.fed++; } };
  return F; }
function tbCrowdStep(dt) { const o = TB.pat; if (!o) return; const p = tbSongAt(tbBeatNow()) % 32, D = TB_FILM, on = TB.patOn; TB_PATU.uPatB.value = TBS.off ? 0 : 0.022 * Math.pow(Math.abs(Math.sin(p * PI)), 0.8);
  TB_PATU.uPatOn.value += ((on ? 1 : 0) - TB_PATU.uPatOn.value) * Math.min(1, dt * 4); if (o.visible && (on || TB_PATU.uPatOn.value > 0.02)) TB.patF.step(Math.floor(p * D.fpb) % D.n, dt); }
function tbCrowdSet(on, quiet) { TB.patOn = on; try { localStorage.setItem('tb-patrons', on ? '1' : '0'); } catch (e) { } if (quiet) TB_PATU.uPatOn.value = on ? 1 : 0; for (const [h, y] of TB.patHit || []) { h.position.y = on ? y : -100; h.updateMatrixWorld(); }
  if (!quiet) toast(on ? 'The regulars are back' : 'You have the place to yourself'); tbNightChips(); if (typeof xrPanelDirty === 'function') xrPanelDirty(); }
// the phone's Time sheet: the night's switches (the headset has them on its panel)
function tbNightUI() { const sh = document.getElementById('sheetTime'); if (sh && !document.getElementById('tbNight')) { const h = document.createElement('h3'); h.textContent = 'The night'; const d = document.createElement('div'); d.className = 'chips'; d.id = 'tbNight';
    d.innerHTML = '<button data-tbn="full">Full show</button><button data-tbn="slow">Slow and low</button><button data-tbn="off">No music</button><button data-tbn="pat">Patrons</button>'; sh.appendChild(h); sh.appendChild(d); d.querySelectorAll('[data-tbn]').forEach(b => { b.onclick = () => LOC.xrOption(b.dataset.tbn); }); } tbNightChips(); }
function tbNightChips() { const on = { full: !TBS.off && TBS.mode === 'full', slow: !TBS.off && TBS.mode === 'slow', off: TBS.off, pat: !!TB.patOn }; document.querySelectorAll('[data-tbn]').forEach(b => b.classList.toggle('on', !!on[b.dataset.tbn])); }
