// ===================== 360 SILOM SOI 4: THE MEN (Ollie's Grok clips; one small VP9 film each in films/, made by tools/tex/bk_men.py) =====================
// You sit, they stroll by. Each man has his own film and his own clock, so he can answer you: look at him for a moment and he notices, smiles and goes back to his drink.
// A film is cut into parts (seg): idle (loops), notice, come (a stride, loops), leave (turns round), away (a stride, loops). Every part starts on a keyframe, so jumping between them never seeks.
// WebCodecs, no <video>: nothing drifts and nothing takes the sound from an audiobook. A browser without it shows the first pictures, standing still.
// They are flat and shot from the front: a walker comes nearly straight at you, and is gone before you could see him side-on (vOff).
// big: the bodybuilders, who should always be most of the lane. now: standing there when you sit down. first: seconds until he may turn up. stay: seconds before his first stroll.
// Every man waits, notices you and strolls off. Rafa's and Kai's walking-up clips march on the spot, so those two come back only while you look elsewhere (bkSlipBack); give them a good clip as "come" in cast.json and they walk up like the rest.
const BK_CAST = [
  { n: 'tiger', big: 1, at: 'A', now: 1 }, { n: 'dex', big: 1, at: 'B', now: 1 }, { n: 'jett', big: 1, at: 'C', now: 1, stay: 30 }, { n: 'viktor', big: 1, at: 'G', now: 1 }, { n: 'bruno', big: 1, at: 'F', now: 1 },
  { n: 'rafa', big: 1, at: 'D', now: 1, stay: 150 }, { n: 'kai', big: 1, at: 'E', now: 1, stay: 210 }, { n: 'ryu', big: 1, at: 'C', first: 4 },
  { n: 'krit', at: 'H', first: 30 }, { n: 'nat', at: 'H', now: 1, stay: 24 }, { n: 'dante', at: 'C', first: 50 }, { n: 'luca', at: 'H', first: 70 }, { n: 'win', at: 'C', first: 90 }, { n: 'rory', at: 'H', first: 110 }];
// where a man can stand, seen from your table: left, middle and right, near and far, none in front of another. Never more than BK_OUT of them out at once (each one is a film being decoded).
const BK_AT = { A: [0.7, -2.6], B: [2.0, -1.1], C: [4.7, -1.6], D: [0.9, 0.7], E: [5.6, 0.95], F: [3.4, 0.9], G: [0.3, 1.75], H: [3.9, 2.15] }, BK_OUT = 9, BK_IN = -0.7, BK_AWAY = -0.15;   // the lines they walk in and away on
const BKM = { men: [], gaze: null, gazeT: 0, tick: 0, sh: null, next: 18, due: 1 };
function bkMenBuild() { const cast = BK_CAST.filter(c => FILM_FILES['bk-' + c.n]), K = BKM; if (!cast.length) return;
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1], 3)); fg.setIndex([0, 2, 1, 0, 3, 2]);
  cast.forEach((c, i) => { const g = new THREE.BufferGeometry(), A = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); A('position', [-.5, 0, 0, .5, 0, 0, .5, 1.8, 0, -.5, 1.8, 0], 3); A('uv', [0, 1, 1, 1, 1, 0, 0, 0], 2); A('aUv', [0, 1, 1, 1, 1, 0, 0, 0], 2); g.setIndex([0, 1, 2, 0, 2, 3]); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 1.5);
    const tex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, THREE.RGBAFormat); tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = true; tex.anisotropy = Math.min(4, MAXANISO); tex.needsUpdate = true;
    const U = { tMan: { value: tex }, uK: { value: 0 }, uL: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector3()) }, uPx: { value: new THREE.Vector2() }, uBr: { value: new THREE.Vector4(0, 0, 1, 0) }, uM: { value: new THREE.Vector2() }, uSw: { value: i * 1.7 }, uT: SHU.uTime, uBn: { value: new THREE.Vector3() } }, V = { tMan: U.tMan, uK: { value: 0 }, uRf: { value: 0 }, uM4: { value: new THREE.Vector4(-.5, 0, .5, 1.8) }, uAu: { value: new THREE.Vector4(0, 0, 1, 1) }, uCu: { value: new THREE.Vector4(0, 0, 1, 1) }, uTint: { value: new THREE.Vector3() }, uSh: { value: new THREE.Vector2(0, -0.5) }, uBox: { value: new THREE.Vector4(-1, 1, -1, 0.4) } };
    const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide, vertexShader: BKM_VS, fragmentShader: BKM_FS, extensions: { derivatives: true } }), o = new THREE.Mesh(g, mat), fl = new THREE.Mesh(fg, new THREE.ShaderMaterial({ uniforms: V, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: BKG_VS, fragmentShader: BKG_FS })); o.name = 'bkman:' + c.n; scene.add(o); fl.name = 'bkfeet:' + c.n; fl.frustumCulled = false; fl.renderOrder = 1; fl.raycast = () => { }; scene.add(fl);
    fl.onBeforeRender = (R, S, cam) => { V.uRf.value = BKR.on.value > 0.5 ? 0 : 1; };
    const M = { c, D: null, film: null, o, U, V, fl, g, tex, i, spot: c.now ? c.at : null, x: 27, z: 0, st: c.now ? 'here' : 'off', t: c.now ? c.stay || 40 + i * 9 : c.first, k: 0, cool: 4 + i * 1.5 }; if (c.now) { [M.x, M.z] = BK_AT[c.at]; bkManLight(M); }
    M.hit = hitBox('Say hello', M.x, -100, M.z, 0.7, 1.9, 0.5, 'bkman:' + c.n); mat.addEventListener('dispose', () => { M.dead = true; if (M.film) M.film.close(); }); K.men.push(M); });
  // the films come after the place has opened: the men already standing there first, then the rest one by one
  const get = async M => { const D = await filmLoad('bk-' + M.c.n); if (!D || M.dead) return; const m = D.m, S = (n, a) => { M.g.attributes[n].array.set(a); M.g.attributes[n].needsUpdate = true; };
    S('position', [m[0], m[1], 0, m[2], m[1], 0, m[2], m[3], 0, m[0], m[3], 0]); S('uv', [D.uv[0], D.uv[3], D.uv[2], D.uv[3], D.uv[2], D.uv[1], D.uv[0], D.uv[1]]); S('aUv', [D.a[0], D.a[3], D.a[2], D.a[3], D.a[2], D.a[1], D.a[0], D.a[1]]); M.U.uPx.value.set(14 / D.w, 14 / D.h); M.V.uM4.value.set(...m); M.V.uAu.value.set(...D.a); M.V.uCu.value.set(...D.uv); M.U.uM.value.set((D.uv[2] - D.uv[0]) / (m[2] - m[0]), 1 / (m[3] - m[1])); M.U.uBr.value.w = (m[0] + m[2]) / 2; M.film = bkFilm(D, M.tex); M.D = D; };
  (async () => { const now = K.men.filter(M => M.c.now), rest = K.men.filter(M => !M.c.now); await Promise.all(now.map(get)); for (const M of rest) { if (M.dead) return; await get(M); } K.all = true; })(); }
const BKM_VS = `attribute vec2 aUv; uniform float uSw; uniform float uT; varying vec2 vUv; varying vec2 vA; varying float vH; varying float vX; varying vec3 vF; varying vec3 vRt; varying float vDist;
void main(){ vec3 c = modelMatrix[3].xyz; vec2 d = cameraPosition.xz - c.xz; float l = max(length(d), 1e-3); vF = vec3(d.x / l, 0.0, d.y / l); vRt = vec3(vF.z, 0.0, -vF.x); vUv = uv; vA = aUv; vX = position.x; vH = position.y; vDist = l;
  float sw = sin(uT * 0.9 + uSw) * 0.006 * position.y; vec3 p = c + vRt * (position.x + sw) + vec3(0.0, position.y, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  vec4 nr = projectionMatrix * viewMatrix * vec4(p + vF * 0.25 * (1.0 - smoothstep(0.0, 0.3, position.y)), 1.0); gl_Position.z = nr.z / nr.w * gl_Position.w; }`   /* a toe nearer you than his heel hangs below the floor line in the picture: it still shows */;
const BKM_FS = `uniform sampler2D tMan; uniform float uK; uniform vec3 uL[5]; uniform vec2 uPx; varying vec2 vUv; varying vec2 vA; varying float vH; varying float vX; varying vec3 vF; varying vec3 vRt; varying float vDist; uniform vec4 uBr; uniform vec2 uM; uniform vec3 uBn;
vec3 lf(vec3 n){ return uL[0] * max(n.x, 0.0) + uL[1] * max(-n.x, 0.0) + uL[2] * max(n.z, 0.0) + uL[3] * max(-n.z, 0.0); }
void main(){
  // he breathes: the ribs widen, the shoulders rise a little, and the weight drifts from foot to foot. uBr = breath, drift, how much, middle; uM = picture widths and heights per metre
  float hy = vH, ch = smoothstep(0.95, 1.25, hy) * (1.0 - smoothstep(1.42, 1.62, hy)), up = smoothstep(1.0, 1.5, hy);
  vec2 w = vec2(-(vX - uBr.w) * ch * 0.022 * uBr.x - 0.012 * uBr.y * smoothstep(0.1, 1.1, hy) * (1.0 - 0.45 * smoothstep(1.2, 1.7, hy)), -0.0065 * uBr.x * up) * uBr.z, q = vec2(w.x * uM.x, -w.y * uM.y), tU = vUv + q, tA = vA + q * 0.5;
  float m0 = texture2D(tMan, tA).g, a = clamp((m0 - 0.5) / max(fwidth(m0), 0.02) + 0.5, 0.0, 1.0) * uK; vec3 al = pow(texture2D(tMan, tU).rgb, vec3(2.2));
  float aL = texture2D(tMan, tA - vec2(uPx.x, 0.0), 2.5).g, aR = texture2D(tMan, tA + vec2(uPx.x, 0.0), 2.5).g, aU = texture2D(tMan, tA - vec2(0.0, uPx.y), 2.5).g; if (a < 0.02) discard;
  // He was filmed in a bright studio. Flatten that light (roll off the sheen, a little less orange), then light him again from where the lamps really are:
  // rounded off from his own outline, so each side takes the colour of the signs it faces and the side away from them falls dark
  al = al * 1.18 / (1.0 + 0.55 * max(al.r, max(al.g, al.b))); al = mix(vec3(dot(al, vec3(0.3, 0.55, 0.15))), al, 0.9);
  float sd = clamp((aL - aR) * 1.5, -1.0, 1.0); vec3 N = normalize(vF * (1.0 - 0.45 * abs(sd)) + vRt * sd); float edge = smoothstep(0.95, 0.35, min(aL, aR)), top = 0.35 + 0.65 * smoothstep(0.15, 1.75, vH);
  vec3 D = lf(N) * 1.05 + lf(vF) * 0.08 + uL[4] * (0.34 * top + 0.55 * (1.0 - aU)); float g = dot(D, vec3(0.3, 0.55, 0.15)); D = mix(vec3(g), D, 0.8);      // neon colours him, it doesn't dye him
  float low = smoothstep(-0.05, 0.95, vH); vec3 amb = vec3(0.085, 0.062, 0.058) + uBn * (1.0 - low) * 0.5;                                  // his legs stand in the dark of the lane, with a little of the wet stones' glow
  vec3 c = al * (D * 0.76 * mix(0.5, 1.0, low) + amb) + lf(-vF * 0.5 + vRt * sign(aL - aR) * 0.8) * edge * (al * 0.35 + 0.006);
  c = 1.0 - exp(-max(c - 0.002, 0.0) * 1.5); c = mix(c, vec3(0.012, 0.008, 0.012), 1.0 - exp(-vDist * 0.022)); gl_FragColor = vec4(pow(c, vec3(1.0 / 2.2)), a); }`;
// ---------- what ties him to the ground ----------
// One flat piece of floor per man, drawn from his own film, so it moves as his feet do. Dark: the stones just under each shoe, and a soft shadow thrown away from the strongest lamp.
// Bright: his reflection in the wet stones, found by following the eye's ray off the floor to him; only where the lane has no mirror pass (the headset), which draws him itself.
const BKG_VS = `uniform vec4 uBox; uniform float uRf; varying vec2 vP; varying vec3 vE; varying vec3 vW;
void main(){ vec3 c = modelMatrix[3].xyz; vec2 d = cameraPosition.xz - c.xz; float l = max(length(d), 1e-3); vec2 f = d / l, r = vec2(f.y, -f.x); vP = vec2(mix(uBox.x, uBox.y, position.x), mix(uBox.z, max(uBox.w, uRf * l * 0.52), position.z)); vE = vec3(l, cameraPosition.y, 0.0);
  vW = vec3(c.x + r.x * vP.x + f.x * vP.y, 0.015, c.z + r.y * vP.x + f.y * vP.y); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`;
const BKG_FS = `uniform sampler2D tMan; uniform float uK, uRf; uniform vec4 uM4, uAu, uCu; uniform vec3 uTint; uniform vec2 uSh; varying vec2 vP; varying vec3 vE; varying vec3 vW;
vec2 tx(vec2 q){ return (q - uM4.xy) / (uM4.zw - uM4.xy); }
float man(vec2 q, float lod){ vec2 t = tx(q), i = smoothstep(vec2(-0.02), vec2(0.03), t) * (1.0 - smoothstep(vec2(0.97), vec2(1.02), t)); return texture2DLodEXT(tMan, vec2(mix(uAu.x, uAu.z, clamp(t.x, 0.02, 0.98)), mix(uAu.w, uAu.y, clamp(t.y, 0.01, 0.99))), lod).g * i.x * i.y; }
float hs(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ float r = vP.x, f = vP.y, ct = 0.0, wide = 0.0;      // every look-up names its own blur level, so skipping one inside an if is safe
  // under the shoes: what of him is within a few centimetres of the floor, just here
  if (abs(f - 0.03) < 0.36) { ct = (man(vec2(r, 0.035), 3.5) + man(vec2(r - 0.035, 0.07), 4.0) + man(vec2(r + 0.035, 0.07), 4.0)) * 0.42; ct = min(ct, 1.0) * exp(-(f - 0.03) * (f - 0.03) * (f > 0.03 ? 60.0 : 34.0)); }
  if (abs(f) < 0.7 && abs(r) < 0.7) wide = (man(vec2(r - 0.08, 0.3), 5.0) + man(vec2(r + 0.08, 0.38), 5.0)) * 0.5 * exp(-f * f * 7.0) * (1.0 - smoothstep(0.45, 0.7, abs(f)));
  // the shadow he throws: this bit of floor is hidden from the lamp by the part of him h metres up
  float h = f / uSh.y, sh = 0.0; if (h > 0.0 && h < 1.9) { float w = 0.02 + 0.10 * h; vec2 q = vec2(r - uSh.x * h, h); if (abs(q.x) < 0.75) sh = (man(q, 3.5) + man(q + vec2(w, w * 0.4), 4.0) + man(q - vec2(w, w * 0.4), 4.0)) * 0.333 * exp(-h * 1.15); }
  float dk = 1.0 - (1.0 - 0.88 * ct) * (1.0 - 0.34 * wide) * (1.0 - 0.7 * sh);
  // the light that falls on him falls on the stones round him too: without it there is nothing for a shadow to show on
  float gr = 0.75 + 0.5 * hs(floor(vW.xz * 110.0)); vec2 pq = vec2(r / 1.05, f / 1.0); vec3 pool = uTint * vec3(0.05, 0.043, 0.038) * pow(max(1.0 - dot(pq, pq), 0.0), 1.6) * gr * (1.0 - dk), c = vec3(0.0);
  float k = vE.x / max(vE.x - f, 0.05), H = vE.y * (k - 1.0); if (uRf > 0.0 && f > 0.0 && H < 1.5 && abs(r * k) < 0.62) { float end = 1.0 - smoothstep(0.8, 1.5, H), jt = hs(gl_FragCoord.xy) - 0.5; vec2 st = floor(vW.xz * vec2(1.6, 3.2)); float wet = 0.45 + 0.55 * hs(st); vec2 q = vec2(r * k + (hs(st + 3.0) - 0.5) * 0.05 * H, H);
    float sp = 0.03 + 0.16 * H, A = 0.0; for (int i = -1; i <= 1; i++) { vec2 p = q + vec2(0.0, (float(i) + jt * 0.8) * sp), t = tx(p); float a = man(p, 2.0 + H * 1.5); vec3 x = texture2DLodEXT(tMan, vec2(mix(uCu.x, uCu.z, clamp(t.x, 0.02, 0.98)), mix(uCu.w, uCu.y, clamp(t.y, 0.01, 0.99))), 2.0 + H * 1.5).rgb; c += x * x * a; A += a; }
    float cs = vE.y / sqrt(vE.y * vE.y + (vE.x - f) * (vE.x - f)), fr = 0.10 + 0.9 * pow(1.0 - cs, 3.0); c *= uTint * wet * fr * exp(-H * 0.6) * 0.333 * end; dk = max(dk, A * 0.333 * 0.35 * end * exp(-H)); }
  c += pool; dk *= uK; c = pow(max(c * uK, 0.0), vec3(1.0 / 2.2)) * smoothstep(0.0, 0.02, c.r + c.g + c.b); if (dk < 0.004 && c.r < 0.004) discard; gl_FragColor = vec4(c, dk + (1.0 - dk) * min(max(c.r, max(c.g, c.b)), 1.0)); }`;
function bkManLight(M) { const L = bkLightAt(M.x, 1.3, M.z); L.forEach((v, k) => M.U.uL.value[k].set(v[0], v[1], v[2])); const q = v => v[0] * 0.3 + v[1] * 0.55 + v[2] * 0.15;
  M.sx = q(L[1]) - q(L[0]); M.sz = q(L[3]) - q(L[2]); { const k = 0.75 / Math.max(q(L[4]) * 1.4 + Math.hypot(M.sx, M.sz), 0.05); M.sx *= k; M.sz *= k; } for (let c = 0; c < 3; c++) { const a = (L[0][c] + L[1][c] + L[2][c] + L[3][c]) * 0.25; M.U.uBn.value.setComponent(c, a * 0.5); M.V.uTint.value.setComponent(c, a * 0.9 + L[4][c] * 0.3 + 0.06); } }
// one man's film. Frames are fed a few ahead in the order he will need them; what comes out goes straight to his texture
function bkFilm(D, tex) { const F = { ok: false, dead: false, seg: null, want: null, n: 0, adv: 0, i: -1, clk: 0, fed: 0, out: -1, plan: [], q: [] }; let dec = null, bytes = null, off = null; const cfg = { codec: 'vp09.00.31.08', codedWidth: D.w, codedHeight: D.h, optimizeForLatency: true };
  const up = src => { const gl = renderer.getContext(), p = renderer.properties.get(tex); if (!p.__webglTexture) renderer.initTexture(tex); if (!p.__webglTexture) return; renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, p.__webglTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); F.pic = true; };
  const drop = () => { for (const f of F.q) f.close(); F.q.length = 0; };
  F.close = () => { F.dead = true; drop(); try { if (dec && dec.state !== 'closed') dec.close(); } catch (e) { } dec = null; bytes = null; try { tex.dispose(); } catch (e) { } };
  const im = new Image(); im.onload = () => { if (!F.dead && !F.pic) up(im); }; im.src = 'data:image/webp;base64,' + D.still;
  F.play = (s, n) => { F.next = s; F.n = n || 0; };    // n: whole strides before he comes to a halt                       // start again from the top of this part (he was out of sight)
  F.sleep = () => { drop(); try { if (dec && dec.state !== 'closed') dec.close(); } catch (e) { } dec = null; F.next = F.want = F.seg = null; fs = null; };      // out of the lane: his decoder goes to someone else
  const reset = () => { drop(); if (dec.state !== 'closed') { dec.reset(); dec.configure(cfg); } F.clk = F.fed; F.out = F.fed - 1; F.plan.length = 0; F.late = 0; };
  const start = () => { dec = new VideoDecoder({ output: f => { if (F.dead) return f.close(); F.q.push(f); }, error: e => { F.why = String(e); F.ok = false; drop(); F.err = (F.err || 0) + 1; if (F.err < 4 && !F.dead) setTimeout(() => { try { start(); F.fed0 = true; F.play(F.seg && D.seg[F.seg] ? F.seg : Object.keys(D.seg)[0]); F.ok = true; } catch (x) { } }, 500); } }); dec.configure(cfg); };
  if (typeof VideoDecoder === 'undefined') F.why = 'no WebCodecs'; else VideoDecoder.isConfigSupported(cfg).then(r => { if (F.dead) return; if (!r.supported) { F.why = 'VP9 not supported'; return; } const s = atob(D.data); bytes = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i); D.data0 = 1; off = [0]; for (const l of D.len) off.push(off[off.length - 1] + l); start(); F.ok = true; }).catch(e => { F.why = String(e); });
  const S = D.seg, rest = S.calm ? 'calm' : 'idle'; let still = 1;       // between sips he just stands for a few breaths
  const after = s => s === 'come' ? 'come' : s === 'leave' || s === 'away' ? 'away' : s === 'calm' && S.idle && --still <= 0 && !F.eyed ? (S.idle2 && Math.random() < 0.5 ? 'idle2' : 'idle') : (s !== 'calm' && (still = 2 + Math.floor(Math.random() * 2)), rest);
  F.waits = () => F.seg === 'idle' || F.seg === 'idle2' || F.seg === 'calm'; F.rest = rest;
  let fs = null, fi = 0;                               // the part and frame being fed
  F.step = dt => { if (F.ok && !F.dead && !dec && F.next) start(); if (!F.ok || F.dead || !dec || dec.state !== 'configured') return;
    if (F.next) { reset(); fs = F.next; fi = S[fs][0]; F.next = null; F.seg = fs; } if (!fs) return;
    F.hurry = clamp((F.hurry || 0) + (F.want && (F.seg === 'idle' || F.seg === 'idle2') ? dt : -dt) * 2, 0, 1); const df = dt * D.fps * (1 + 0.4 * F.hurry);      // you looked while he was busy: he finishes a little quicker
    if (F.out >= F.clk - 3) { F.adv += df; F.clk += df; }       // a slow decoder holds him back rather than making him jump
    let last = null; while (F.q.length && Math.round(F.q[0].timestamp / 1e4) <= F.clk) { if (last) last.close(); last = F.q.shift(); }
    if (last) { const a = Math.round(last.timestamp / 1e4); F.out = a; up(last); last.close(); while (F.plan.length && F.plan[0][0] < a) F.plan.shift(); if (F.plan.length) { F.seg = F.plan[0][1]; F.i = F.plan[0][2]; } }
    let c = 0; while (F.fed <= F.clk + 5 && dec.decodeQueueSize < 8 && c++ < 6) {
      if (fs === 'come' && S.stop && fi === S.come[0] + (D.exit || 0) && F.n-- <= 0) { fs = 'stop'; fi = S.stop[0]; }
      if (fi >= S[fs][1]) { const w = F.want && S[F.want] && fs !== 'come' && fs !== 'stop' ? F.want : after(fs); if (w === F.want) F.want = null; fs = S[w] ? w : fs; fi = S[fs][0]; }
      else if (F.want && S[F.want] && ((fs === 'idle' && D.ex.includes(fi - S.idle[0])) || (fs === 'calm' && D.exc.includes(fi - S.calm[0])))) { fs = F.want; F.want = null; fi = S[fs][0]; }
      F.plan.push([F.fed, fs, fi - S[fs][0]]); dec.decode(new EncodedVideoChunk({ type: fi === S[fs][0] ? 'key' : 'delta', timestamp: F.fed * 1e4, data: bytes.subarray(off[fi], off[fi + 1]) })); F.fed++; fi++; } };
  return F; }
// the line he walks to his place, straight up the lane and then a smooth curve across: a list of [x, z, metres still to go]
function bkPath(at) { const P = [], n = 90, x1 = 27, c = 6.5; let l = 0; for (let i = 0; i <= n; i++) { const x = lerp(at[0], x1, i / n), t = clamp((x - at[0]) / c, 0, 1), z = lerp(at[1], BK_IN, t * t * (3 - 2 * t)); if (i) l += Math.hypot(x - P[i - 1][0], z - P[i - 1][1]); P.push([x, z, l]); } return P; }
function bkOnPath(P, s) { let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P[m][2] <= s) a = m; else b = m; } const u = clamp((s - P[a][2]) / (P[b][2] - P[a][2]), 0, 1); return [lerp(P[a][0], P[b][0], u), lerp(P[a][1], P[b][1], u)]; }
// he sets off so that his last whole stride ends where he starts to slow down, and moves only as fast as his film runs: the feet stay on the stones
function bkSetOff(M) { const D = M.D, v = D.v.come / D.fps, p = D.seg.come[1] - D.seg.come[0], ex = D.exit || 0, st = D.seg.stop ? D.seg.stop[1] - D.seg.stop[0] : 1; M.P = bkPath(BK_AT[M.spot]); M.slow = v * st * 0.34; const L = M.P[M.P.length - 1][2], n = Math.max(1, Math.floor((L - M.slow - ex * v) / (p * v))); M.s = M.slow + (n * p + ex) * v; M.st = 'come'; M.oz = 0; M.halt = 0; [M.x, M.z] = bkOnPath(M.P, M.s); M.film.play('come', n); }
function bkNotice(M) { if (M.cool > 0 || M.going || !M.D.seg.notice || !M.film.waits()) return false; M.film.want = 'notice'; M.cool = 13; return true; }
function bkMenUpdate(dt) { if (!BKM.men.length) return; const e = camera.matrixWorld.elements, cx = e[12], cy = e[13], cz = e[14], fx = -e[8], fy = -e[9], fz = -e[10]; BKM.tick++; BKM.time = (BKM.time || 0) + dt; let best = null, bA = 0.985;
  const free = Object.keys(BK_AT).filter(k => !BKM.men.some(M => M.spot === k)), warm = BKM.tick < 6;
  // no more than two on the move at once, and most of the lane is always the big men
  const moving = () => BKM.men.filter(m => m.going || m.st === 'come' || (m.st === 'leave' && m.x < 15)).length, bigs = () => BKM.men.filter(m => m.c.big && (m.st === 'here' && !m.going || m.st === 'come')).length;
  if ((BKM.due -= dt) < 0) { BKM.due = 1; const out = BKM.men.filter(M => M.st !== 'off').length, kept = BKM.men.filter(M => M.D && !M.D.seg.come).map(M => M.c.at), room = free.filter(k => !kept.includes(k)), few = BKM.men.filter(M => !M.c.big && M.st !== 'off').length < 2, L = room.length && out < BK_OUT ? BKM.men.filter(M => M.st === 'off' && M.t < 0 && (M.c.big || few) && M.film && M.film.ok && M.D.seg.come) : [];
    if (L.length) { const B = L.filter(M => M.c.big), P = B.length && (bigs() < 7 || Math.random() < 0.75) ? B : L, M = P.reduce((a, b) => b.t < a.t ? b : a); M.spot = room.includes(M.c.at) ? M.c.at : room[0]; bkSetOff(M); BKM.due = rnd(5, 12); } }
  for (const M of BKM.men) { if (!M.D) { M.o.visible = warm; if (M.st === 'off') M.t -= dt; continue; } const S = M.D.seg, v = M.D.v, f = M.film; let kT = 1; M.cool -= dt;
    let dx = M.x - cx, dz = M.z - cz, l = Math.max(Math.hypot(dx, dz), 0.01), dy = 1.35 - cy, dot = (dx * fx + dy * fy + dz * fz) / Math.hypot(l, dy); const seen = dot > 0.35 || l < 1;
    if (M.st === 'off') { kT = 0; M.k = 0; M.t -= dt; if (!S.come && M.t < 0 && f.ok && free.includes(M.c.at) && BKM.men.filter(m => m.st !== 'off').length < BK_OUT) bkSlipBack(M, cx, cz, fx, fz); }
    else if (M.st === 'come') { const v1 = v.come / M.D.fps; if (f.seg === 'come') M.s = Math.max(M.slow * 0.6, M.s - f.adv * v1); else if (f.seg === 'stop') { if (!M.halt) M.halt = Math.max(M.s, 1e-3); const n = S.stop[1] - S.stop[0], u = clamp(f.i / (n * 0.7), 0, 1); M.s = M.halt * (1 - u) * (1 - u); }
      const p = bkOnPath(M.P, M.s); bkStepAside(M, p, cx, cz, dt); M.x = p[0]; M.z = p[1] + M.oz; if (f.waits() && !f.next && (M.halt || !S.stop)) { M.st = 'here'; M.t = M.c.stay || rnd(45, 95); } }
    else if (M.st === 'here') { if (!f.seg && f.ok) f.play(f.rest); if (S.leave && f.ok) { M.t -= dt; if (M.t < 0 && (M.going || f.seg === 'leave' || (moving() < 2 && (!M.c.big || bigs() > 5)))) { if (!M.going) { f.want = 'leave'; M.going = true; } if (f.seg === 'leave' || f.seg === 'away') { M.st = 'leave'; M.going = false; } } } }
    else if (M.st === 'leave') { const go = M.D.go || 40, u = f.seg === 'away' ? 1 : clamp((f.i - go) / 14, 0, 1), ds = v.away / M.D.fps * f.adv * u, dz = clamp((BK_AWAY - M.z) * 0.35, -0.4, 0.4); M.x += ds * Math.sqrt(1 - dz * dz); M.z += ds * dz; const o0 = M.oz || 0; bkStepAside(M, [M.x, M.z - o0], cx, cz, dt); M.z += M.oz - o0; if (M.spot && Math.hypot(M.x - BK_AT[M.spot][0], M.z - BK_AT[M.spot][1]) > 2) M.spot = null; if (M.x > 34) kT = 0; if (M.x > 36) { M.st = 'off'; M.t = rnd(30, 70); f.sleep(); } }
    f.adv = 0; { const T = BKM.time, q = T * 1.55 + M.i * 1.9, B = M.U.uBr.value; B.x = Math.sin(q) + 0.25 * Math.sin(2 * q + 0.6); B.y = Math.sin(T * 0.41 + M.i * 2.3) + 0.5 * Math.sin(T * 0.73 + M.i); B.z += clamp((f.waits() ? 1 : 0) - B.z, -dt * 2, dt * 0.8); }
    M.k += clamp(kT - M.k, -dt * 2.5, dt * 1.2); const near = M.st === 'here' ? sstep(0.9, 1.4, l) : sstep(0.6, 1.1, l); M.U.uK.value = f.pic ? M.k * near : 0; M.o.visible = M.U.uK.value > 0.01 || warm; M.o.position.set(M.x, 0, M.z);
    if (f.next || (M.st !== 'off' && (seen || M.st !== 'here'))) f.step(dt);
    if (M.st !== 'here' && (BKM.tick + M.i) % 6 === 0) bkManLight(M); M.hit.position.set(M.x, M.o.visible ? 1.0 : -100, M.z); M.hit.updateMatrixWorld();
    // his patch of floor: the shadow's lean seen from where you are, never quite edge-on (he is a picture)
    M.fl.visible = M.o.visible; if (M.fl.visible) { M.fl.position.set(M.x, 0, M.z); M.V.uK.value = M.U.uK.value; const rx = -dz / l, rz = dx / l, sr = M.sx * rx + M.sz * rz; let sf = -(M.sx * dx + M.sz * dz) / l; if (Math.abs(sf) < 0.28) sf = sf < 0 ? -0.28 : 0.28; M.V.uSh.value.set(sr, sf); M.V.uBox.value.set(-1.05 + Math.min(0, sr * 1.2), 1.05 + Math.max(0, sr * 1.2), Math.min(-1, sf * 1.7), Math.max(1, sf * 1.7)); }
    if (M.o.visible && l < 11 && dot > bA) { bA = dot; best = M; } }
  // you look at him for a moment: he notices. And now and then one of them looks over first
  if (best !== BKM.gaze) { if (BKM.gaze && BKM.gaze.film) BKM.gaze.film.eyed = false; if (best && best.film) best.film.eyed = true;      // while you look at him he stays ready to answer
    BKM.gaze = best; BKM.gazeT = 0; } else if (best) { BKM.gazeT += dt; if (BKM.gazeT > 1.1 && bkNotice(best)) BKM.gazeT = -6; }
  BKM.next -= dt; if (BKM.next < 0) { BKM.next = rnd(16, 34); const L = BKM.men.filter(M => M.st === 'here' && M.D && M.D.seg.notice && M.cool <= 0); if (L.length) bkNotice(L[Math.floor(Math.random() * L.length)]); } }
// a man without a walking-up clip is simply back in his place when you next look that way
function bkSlipBack(M, cx, cz, fx, fz) { const [x, z] = BK_AT[M.c.at], dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz), h = Math.hypot(fx, fz) || 1; if (l < 1.5 || (dx * fx + dz * fz) / l / h > 0.1) return; M.spot = M.c.at; M.x = x; M.z = z; M.oz = 0; M.st = 'here'; M.t = rnd(120, 200); M.film.play(M.film.rest); bkManLight(M); }
function bkStepAside(M, p, cx, cz, dt) { const dx = p[0] - cx, dz = p[1] + (M.oz || 0) - cz, near = Math.abs(dx) < 2.4 && Math.abs(dz) < 0.95; M.oz = near ? clamp((M.oz || 0) + (dz >= 0 ? 1 : -1) * dt * 0.7, -1, 1.6) : (M.oz || 0) * Math.max(0, 1 - dt * 0.5); }     // somebody is standing in his way
function bkManTap(n) { const M = BKM.men.find(m => m.c.n === n); if (!M) return; M.cool = 0; bkNotice(M); }
