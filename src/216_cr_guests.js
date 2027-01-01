// ===================== 216 THE CRIMSON ROOM: THE OTHER GUESTS (1 Jan 2027, Ollie: "a decent level of being packed, not packed but full") =====================
// Cut-outs from Ollie's own cafe and liner sheets (tools/tex/cr_guests.py -> art/crguests.js), all in one draw call. They turn about their own hips towards you, and a profile is mirrored
// when you cross to its other side, so a couple go on facing each other. They breathe and lean a little. A guest fades out within about two metres, where a flat picture would show.
// "Guests" on the act list turns them off: the room is yours alone again. They go home at closing time. Filmed people (the Grok / Gemini clips) should replace them one by one.
// [picture, x, z, floor, way they face [dx, dz] (0 = no side), tint, near]
const CR_FOLK = [
  ['rustL', 2.9, 1.42, 0, [0, -1], 0.9], ['navyL2', 3.35, -1.03, 0, [1, 0], 1.1],
  ['greyL', 2.15, 1.45, 0, [1, 0], 0.95], ['creamR', -2.2, 1.45, 0, [-1, 0], 0.8],
  ['creamL', -2.99, -1.9, 0, [1, 0], 0.8], ['navyR', -2.09, -1.94, 0, [-1, 0], 1.1],
  ['silverL', -2.5, 4.84, 1, [0, -1], 0.9], ['rustR', -2.9, 1.42, 0, [0, -1], 0.85],             // a booth each, watching the stage
  ['fur', 4.12, -2.1, 0, 0, 0.85]];
CR.gstU = { value: new THREE.Vector3() };
const CRG = { on: true, k: { value: 1 }, t: { value: 0 }, m: null, last: null, n: 0 };
function crGuests() { if (!artHas('crguests')) return; const D = ART.data.crguests, N = CR_FOLK.length, g = new THREE.PlaneGeometry(1, 1, 1, 10); g.translate(0, 0.5, 0);
  const m = artMat('crguests', 'crguests', 'crgst', { roughness: 0.85, emissive: 0x000000 }, { extraUniforms: { uGk: CRG.k, uGt: CRG.t, uCrG: CR.gstU },
    vertPars: 'attribute vec4 aR, aS, aW; uniform float uGt; varying float vGa; varying float vGh;\n',
    vertMain: `{ vec3 ip = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 tc = cameraPosition - ip; float a = atan(tc.x, tc.z); vec3 rt = vec3(cos(a), 0.0, -sin(a));
      float sg = aS.w == 0.0 ? 1.0 : (dot(vec3(aW.x, 0.0, aW.y), rt) * aS.w < 0.0 ? -1.0 : 1.0), y = transformed.y, u = sg > 0.0 ? position.x + 0.5 : 0.5 - position.x;      // mirrored by swapping the picture's sides, so the face still points at you

      float up = smoothstep(0.3, 1.0, y), br = sin(uGt * 1.35 + aW.z * 6.28), ln = 0.011 * sin(uGt * 0.31 + aW.z * 17.0) + 0.006 * sin(uGt * 0.83 + aW.z * 29.0);
      float x = (u - aS.z) * aS.x + up * up * aS.y * ln; transformed = rt * x * sg + vec3(0.0, y * aS.y + up * 0.0035 * br, 0.0); vUv = aR.xy + vec2(u, uv.y) * (aR.zw - aR.xy); vGh = y; vGa = smoothstep(aW.w * 0.86, aW.w, length(tc.xz)); }`,
    fragPars: 'uniform float uGk; uniform vec3 uCrG; varying float vGa; varying float vGh;\n', mapFrag: ART_ALPHA + ' texelColor.a *= vGa * uGk; diffuseColor *= texelColor;',
    afterEmissive: 'totalEmissiveRadiance += diffuseColor.rgb * uCrG * (0.35 + 0.65 * vGh);',
    afterProject: '{ vec3 t2 = cameraPosition - (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; t2.y = 0.0; vNormal = normalize((viewMatrix * vec4(normalize(vec3(0.0, 0.7, 0.0) + normalize(t2 + vec3(1e-4, 0.0, 0.0))), 0.0)).xyz); }' });
  const im = new THREE.InstancedMesh(g, m, N), aR = new Float32Array(N * 4), aS = new Float32Array(N * 4), aW = new Float32Array(N * 4), M = new THREE.Matrix4(), c = new THREE.Color(), L = CR_FOLK.slice().sort((p, q) => Math.hypot(p[1] - 2.5, p[2] - 4.8) - Math.hypot(q[1] - 2.5, q[2] - 4.8));
  L.forEach((p, i) => { const r = D.r[p[0]], h = r[5], f = p[4]; aR.set(r.slice(0, 4), i * 4); aS.set([h * r[4], h, r[6], f ? (/L/.test(p[0]) && p[0] !== 'navyL2' ? 1 : -1) : 0], i * 4); aW.set([f ? f[0] : 0, f ? f[1] : 0, (i * 0.381) % 1, p[6] || 2.0], i * 4); M.makeTranslation(p[1], [0, CR.yU, CR.yB][p[3]], p[2]); im.setMatrixAt(i, M); im.setColorAt(i, c.setRGB(p[5] * 0.66, p[5] * 0.54, p[5] * 0.47)); });
  g.setAttribute('aR', new THREE.InstancedBufferAttribute(aR, 4)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(aS, 4)); g.setAttribute('aW', new THREE.InstancedBufferAttribute(aW, 4)); im.frustumCulled = false; STATS.tris += N * 20; CRG.m = artAdd(im, 'crguests'); }
if (typeof ART_PUT !== 'undefined') ART_PUT.crimson = () => crGuests();
// each frame: who is in, how much light falls on them, and a hand of applause when a number ends
function crGuestsStep(dt, dip) { const late = CR.W && CR.W.late, to = CRG.on && !late ? 1 : 0, L = CR.L; CRG.k.value = crSnap() || dt === undefined ? to : crTo(CRG.k.value, to, dt / 2.5); CRG.t.value = ENV.time; const S = CR.stg.c, v = (0.02 * L.lamp + 0.02 * L.ceil + 0.03 * L.stage) * dip; CR.gstU.value.set(v, v * (0.5 + 0.25 * S[1]), v * (0.35 + 0.3 * S[2]));
  if (CRG.m) CRG.m.visible = CRG.k.value > 0.01 || CR.warmN > 0;
  const T = SCORE.cur, id = crPlaying() && T ? T.id : null; if (CRG.last && id !== CRG.last) { if (ENV.time - CRG.t0 > 25 && CRG.k.value > 0.5) crClap(); CRG.last = null; } if (id && id !== CRG.last) { CRG.last = id; CRG.t0 = ENV.time; } }
function crGuestsSet() { CRG.on = !CRG.on; toast(CRG.on ? 'The tables fill up' : 'The room is yours alone'); crActChips(); if (typeof XUI !== 'undefined') XUI.dirty = true; }
// a small house clapping: each guest keeps their own time and place, starts a little late and tails off alone
function crClap() { CRG.clapT = ENV.time; const c = CRS.c; if (!c || !SND.on) return; const now = c.currentTime + 0.25; CR_FOLK.forEach(p => { const pan = sndPanner(p[1], [0, CR.yU, CR.yB][p[3]] + 1.1, p[2], 3.2), n = p[0] === 'couple' ? 2 : 1; pan.connect(SND.amb); for (let j = 0; j < n; j++) { const rate = 3.4 + Math.random() * 1.3, t0 = Math.random() * 0.7, d = 3.2 + Math.random() * 2.6, f = 900 + Math.random() * 900, lv = 0.2 + Math.random() * 0.14;
    for (let t = t0; t < d; t += (1 + (Math.random() - 0.5) * 0.16) / rate) { const b = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(), at = now + t; b.buffer = SND.noise; q.type = 'bandpass'; q.frequency.value = f * (0.94 + Math.random() * 0.12); q.Q.value = 1.3; kitEnv(g, at, 0.0015, lv * Math.min(1, (d - t) / 1.4 + 0.15) * (0.8 + 0.4 * Math.random()), 0.03); b.connect(q); q.connect(g); g.connect(pan); b.start(at, Math.random()); b.stop(at + 0.08); } } }); }
