// ===================== 40 CAPRI: LIGHT, LIFE, SOUND AND THE PLACE DEFINITION =====================
const CPT = { ok: false, n: 0 }, CPT2 = { ok: false, n: 0 };
// rock faces borrow the limestone cliff from the Alps sheet until Capri's own sheets arrive
function cpTexLoad() {
  const A = solarPos(ENV.doy, sunsetHour(ENV.doy)).az; SEA_BEARING = ((A - 18) % 360 + 360) % 360; LOC.bearing = SEA_BEARING; CP.sunsetAz = A;
  if (typeof CP_TEXP !== 'undefined') { const R = (b, k) => (i, L, h) => clamp(b - h * k, 0.05, 1), io = { imgOnly: true, keep: true };
    const second = () => typeof CP_TEXP2 === 'undefined' ? null : phLoad(CP_TEXP2, { pine: ['-', io], oak: ['-', io], lentisk: ['-', io], broom: ['-', io], cypress: ['-', io], agave: ['-', io], cloud: ['-', io],
      hill: ['cpPhHill', { k: 1.2, rough: () => 0.92 }], cliff2: ['cpPhCliff2', { k: 1.4, rough: () => 0.9 }] }, CPT2);
    return (async () => { await phLoad(CP_TEXP, { terra: ['cpTerra', { k: 1.6, rough: R(0.8, 0.25) }], plaster: ['cpPlaster', { k: 0.55, rough: () => 0.93 }], rubble: ['cpStone', { k: 2.4, rough: R(0.92, 0.1) }],
      sand: ['cpCap', { k: 0.8, rough: () => 0.86 }], timber: ['cpWood', { k: 1.7, rough: R(0.86, 0.1) }], shutter: ['cpPhShutter', { k: 1.6, clampT: true, rough: () => 0.66 }],
      stripe: ['cpPhStripe', { k: 1.0, rough: () => 0.9 }], linen: ['cpLinen', { k: 0.35, rough: () => 0.95 }], majolica: ['cpPhMaj', { k: 0.7, clampT: true, rough: (i, L, h) => clamp(0.14 + h * 0.1, 0.08, 0.3) }],
      cliff: ['phCliff', { k: 1.5, rough: () => 0.88 }], macchia: ['cpPhVeg', { k: 1.6, rough: () => 0.9 }], pot: ['cpPhPot', { k: 0.9, clampT: true, rough: () => 0.86 }], cake: ['cpPhCake', { k: 1.6, rough: () => 0.88 }],
      boug: ['-', { imgOnly: true, keep: true }], lemon: ['-', { imgOnly: true, keep: true }], jasmine: ['-', { imgOnly: true, keep: true }], rosemary: ['-', { imgOnly: true, keep: true }], pine: ['-', { imgOnly: true, keep: true }] }, CPT); await second(); })(); }
  if (typeof OE_TEXP === 'undefined') return null; return phLoad(OE_TEXP, { cliff: ['phCliff', { k: 1.5, gain: 1.05, rough: () => 0.88 }] }, CPT); }
// the photo tiles replace the painted stand-ins where they arrived
function cpPhotoMats() {
  if (TEX.cpPhShutter) phSwap('cpShutter', 'cpPhShutter', { color: 0xffffff, roughness: 1 });
  if (TEX.cpPhStripe) phSwap('cpStripe', 'cpPhStripe', { color: 0xffffff, roughness: 1 });
  if (TEX.cpPhMaj) phSwap('cpMajolica', 'cpPhMaj', { color: 0xffffff, roughness: 1, tile: 0.8 });
  if (TEX.cpPhPot) phSwap('cpTerraPot', 'cpPhPot', { color: 0xf2f2f2, roughness: 1, tile: 0.6 });
  if (TEX.cpPhCake && MATS.cpCake) { const m = MATS.cpCake; m.userData.cake = TEX.cpPhCake.map; }
}
function makeCpMaterials2() {
  // frosted granita glass with condensation droplets catching the light
  stdMat('cpFrostGlass', { color: 0xf2fbff, transparent: true, opacity: 0.24, roughness: 0.06, metalness: 0, envMapIntensity: 2.0, depthWrite: false, tile: 1, cast: false }, { noWet: true, key: 'cpfg', fragPars: GLSL_NOISE,
    mapFrag: '#include <map_fragment>\n{ vec2 q = vec2(atan(vWPos.x - ' + 'cpGX, vWPos.z - cpGZ) * 0.034, vWPos.y) * 1100.0; vec2 id = floor(q); vec2 f = fract(q) - 0.5; float h = h21(id); vec2 o = vec2(h21(id + 3.7), h21(id + 9.1)) - 0.5; float d = length(f - o * 0.5); float drop = step(0.45, h) * smoothstep(0.32, 0.18, d) * smoothstep(0.17, 0.12, vWPos.y - cpGY);\n  diffuseColor.a = mix(diffuseColor.a + 0.1 * smoothstep(0.16, 0.02, vWPos.y - cpGY), 0.6, drop); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), drop * 0.5); }',
    afterEmissive: '{ vec2 q = vec2(atan(vWPos.x - cpGX, vWPos.z - cpGZ) * 0.034, vWPos.y) * 1100.0; float h = h21(floor(q)); vec3 Vw = normalize(vWPos - cameraPosition); float gl = pow(max(dot(reflect(Vw, normalize((vec4(normal, 0.0) * viewMatrix).xyz)), uSunDir), 0.0), 60.0); totalEmissiveRadiance += uSunCol * gl * step(0.8, h) * 0.6; }' });
  stdMat('cpGranita', { color: 0xf3e6a2, roughness: 0.38, tile: 1, cast: false }, { noWet: true, key: 'cpgr', trans: 0.9, fragPars: GLSL_NOISE,
    mapFrag: '#include <map_fragment>\n{ float n = vn(vWPos.xz * 900.0 + vWPos.y * 700.0) * 0.6 + vn(vWPos.xy * 2600.0) * 0.4; diffuseColor.rgb *= 0.86 + 0.24 * n; }',
    afterEmissive: '{ vec3 Vw = normalize(vWPos - cameraPosition); vec3 id = floor(vWPos * 1400.0); float h = fract(sin(dot(id, vec3(12.9898, 78.233, 37.719))) * 43758.5453); float gl = pow(max(dot(reflect(Vw, normalize((vec4(normal, 0.0) * viewMatrix).xyz)), uSunDir), 0.0), 8.0); totalEmissiveRadiance += (uSunCol * 0.9 + vec3(0.2)) * step(0.985, h) * gl * 1.4; }' });
  { const [cv, g] = cpCv(128, 128); g.fillStyle = '#f2cf2e'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fbf3d0'; g.beginPath(); g.arc(64, 64, 58, 0, TAU); g.fill(); for (let k = 0; k < 9; k++) { g.fillStyle = '#f5dc58'; g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 52, k * TAU / 9 + 0.06, (k + 1) * TAU / 9 - 0.06); g.fill(); } g.fillStyle = '#fbf3d0'; g.beginPath(); g.arc(64, 64, 6, 0, TAU); g.fill();
    stdMat('cpLemonSlice', { map: canvasTex(cv), roughness: 0.3, tile: 1 }, { key: 'cpls', noWet: true, trans: 0.8 }); }
  stdMat('cpWater', { color: 0xe8f6f4, transparent: true, opacity: 0.32, roughness: 0.02, envMapIntensity: 2.0, depthWrite: false, tile: 1, cast: false }, { noWet: true, key: 'cpwt', fragPars: GLSL_NOISE,
    afterEmissive: '{ vec2 q = vec2(atan(vWPos.x, vWPos.z) * 40.0, vWPos.y * 600.0 - uTime * 3.0); vec2 id = floor(q); float h = h21(id); vec2 f = fract(q) - 0.5; totalEmissiveRadiance += vec3(0.9) * step(0.93, h) * smoothstep(0.25, 0.05, length(f)) * 0.35; }' });
  const g = CP.granita || [0, 0, 0]; for (const n of ['cpFrostGlass']) { const m = MATS[n], ob = m.onBeforeCompile; m.onBeforeCompile = sh => { ob(sh); sh.fragmentShader = 'const float cpGX = ' + (CP_GRAN[0]).toFixed(4) + ', cpGY = ' + (CP_GRAN[1]).toFixed(4) + ', cpGZ = ' + (CP_GRAN[2]).toFixed(4) + ';\n' + sh.fragmentShader; }; }
}
const CP_GRAN = [CP.table[0] + 0.12, 0.745, CP.table[1] + 0.02];
// ---------- effects: espresso steam and the table lamps ----------
function cpEffects() {
  const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: SHU.uTime, uL: { value: new THREE.Color(1, 1, 1) } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uT; uniform vec3 uL; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }\nvoid main(){ float y = vUv.y; float x = vUv.x - 0.5 + 0.16 * sin(y * 5.0 + uT * 1.1) * y + 0.06 * sin(y * 12.0 - uT * 2.3) * y; float w = 0.035 + 0.17 * y; float tx = n(vec2(vUv.x * 5.0, y * 4.0 - uT * 0.8)) * 0.6 + n(vec2(vUv.x * 11.0, y * 9.0 - uT * 1.6)) * 0.4; float a = exp(-x * x / (w * w)) * smoothstep(0.0, 0.08, y) * (1.0 - smoothstep(0.35, 1.0, y)) * smoothstep(0.35, 0.8, tx); gl_FragColor = vec4(uL, a * 0.42); }' });
  CP.steamMat = sm; const [sx, sy, sz] = CP.steamAt; for (let k = 0; k < 2; k++) { const g = new THREE.PlaneGeometry(0.13, 0.3); g.translate(0, 0.15, 0); const m = new THREE.Mesh(g, sm); m.position.set(sx + k * 0.006, sy, sz - k * 0.004); m.renderOrder = 5; scene.add(m); CP.steamM.push(m); }
  // a small glass lantern on each table, lit at dusk
  const tbls = [CP.table, [2.9, -4.35], [-4.35, -4.3], [3.5, -0.35], [-3.1, 0.7]];
  tbls.forEach(([x, z], i) => { const lx = x + (i === 0 ? -0.12 : 0.12), lz = z + (i === 0 ? -0.25 : -0.12); cpLatheAt([[0, 0], [0.04, 0], [0.04, 0.012], [0, 0.012]], 10, MATS.cpIron, lx, 0.745, lz, 1); cpLatheAt([[0, 0.012], [0.036, 0.012], [0.038, 0.1], [0.03, 0.11], [0, 0.11]], 12, MATS.cpGlassW, lx, 0.745, lz, 1);
    cpLatheAt([[0, 0.012], [0.016, 0.012], [0.016, 0.04], [0, 0.04]], 8, MATS.cpPorc, lx, 0.745, lz, 1); { const g = new THREE.SphereGeometry(0.006, 6, 4); g.scale(1, 2.2, 1); SB.add(g, MATS.flame, mtx(lx, 0.745 + 0.052, lz)); } halo(lx, 0.8, lz, 0.12, [1, 0.7, 0.38], 1); if (i === 0) PL.cpTable = [lx, 0.95, lz]; });
}
// ---------- the look: a grade and sky colours keyed to the sun's height, taken from the reference paintings ----------
// el: sun elevation. gain/lift/gam/sat/con grade the image (display space); A/B/C/D steer the sky hue (horizon towards / away from
// the sun, mid sky, zenith), Lb brightens the horizon under the sun; cs/ca tint the clouds' lit and shaded sides; ex scales exposure
const CP_LOOK = [
  { el: 35, Kn: 0.35, Ti: 0, ex: 0.85, am: 1.0, Gc: 0, Bw: 0.09, Zr: 0.55, Up: 0, gain: [1.05, 1.0, 0.92], lift: [0.012, 0.006, 0], gam: [1, 1, 1], sat: 1.3, con: 1.04, k: 0.5, A: '#dfe4ea', B: '#cdd9e8', C: '#a8c6e8', D: '#86b4e6', Lb: 0, cs: [1.02, 1, 0.97], ca: [1, 1, 1.05] },
  { el: 15, Kn: 0.35, Ti: 0, ex: 0.9, am: 1.05, Gc: 0.3, Bw: 0.09, Zr: 0.55, Up: 0, gain: [1.07, 1.0, 0.89], lift: [0.015, 0.006, 0], gam: [1, 1, 1], sat: 1.3, con: 1.05, k: 0.5, A: '#eee0cc', B: '#cfd6e2', C: '#aec6e4', D: '#88b2e2', Lb: 0.05, cs: [1.02, 0.98, 0.94], ca: [1, 1, 1.04] },
  { el: 6, Kn: 0.2, Ti: 0.15, ex: 1.12, am: 1.2, Gc: 5.0, Bw: 0.09, Zr: 0.55, Up: 0.4, gain: [1.07, 0.99, 0.88], lift: [0.02, 0.004, 0.01], gam: [1, 1, 1], sat: 1.3, con: 1.06, k: 0.8, A: '#f8a040', B: '#d49494', C: '#eaa090', D: '#98a8d0', Lb: 0.1, cs: [1.2, 1.0, 0.86], ca: [1.15, 0.98, 1.02] },
  { el: 1, Kn: 0.18, Ti: 0.2, ex: 1.45, am: 1.5, Gc: 8.0, Bw: 0.08, Zr: 0.6, Up: 0.75, gain: [1.06, 0.98, 0.9], lift: [0.03, 0, 0.03], gam: [1, 1, 1], sat: 1.22, con: 1.06, k: 0.92, A: '#f88a30', B: '#c46c84', C: '#ea8478', D: '#a88cc0', Lb: 0.15, cs: [1.6, 1.05, 0.85], ca: [1.6, 1.1, 1.3] },
  { el: -2.5, Kn: 0.24, Ti: 0.15, ex: 1.25, am: 1.5, Gc: 3.0, Bw: 0.06, Zr: 0.42, Up: 0.25, gain: [1.03, 0.98, 0.98], lift: [0.015, 0.004, 0.04], gam: [1, 1, 1], sat: 1.2, con: 1.05, k: 0.9, A: '#f8945a', B: '#9a6484', C: '#7c7cb8', D: '#3c66b4', Lb: 0.5, cs: [1.7, 0.95, 0.85], ca: [1.3, 1.1, 1.55] },
  { el: -6, Kn: 0.35, Ti: 0, ex: 1.0, am: 1.4, Gc: 0.6, Bw: 0.05, Zr: 0.36, Up: 0.1, gain: [1.01, 0.99, 1.0], lift: [0.01, 0.006, 0.04], gam: [1, 1, 1], sat: 1.18, con: 1.05, k: 0.9, A: '#f0784a', B: '#5a5288', C: '#5868a8', D: '#24509c', Lb: 0.6, cs: [1.6, 0.9, 0.85], ca: [1.05, 1.0, 1.5] },
  { el: -12, Kn: 0.35, Ti: 0, ex: 1.0, am: 1.2, Gc: 0, Bw: 0.03, Zr: 0.4, Up: 0, gain: [1.0, 0.99, 1.0], lift: [0, 0.01, 0.04], gam: [1, 1, 1], sat: 1.15, con: 1.08, k: 0.85, A: '#d06a40', B: '#1c3060', C: '#123070', D: '#041a42', Lb: 1.2, cs: [1, 1, 1], ca: [0.85, 1.0, 1.35] }];
const cpLin = h => { const c = new THREE.Color(h); c.convertSRGBToLinear(); return [c.r, c.g, c.b]; };
for (const L of CP_LOOK) for (const k of ['A', 'B', 'C', 'D']) L[k] = cpLin(L[k]);
function cpLookAt(el) { const K = CP_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const mix = (x, y) => Array.isArray(x) ? x.map((v, j) => v + (y[j] - v) * f) : x + (y - x) * f, o = {}; for (const k in a) o[k] = mix(a[k], b[k]); return o; }
function cpArtSkyJS(v, pc, L, sd) { if (L.k < 0.001) return pc; const vy = Math.max(v[1], 0), hl = Math.hypot(v[0], v[2]) || 1, sl = Math.hypot(sd.x, sd.z) || 1, tw = clamp(((v[0] * sd.x + v[2] * sd.z) / (hl * sl)) * 0.5 + 0.5, 0, 1);
  const p1 = Math.pow(tw, 4), p2 = Math.pow(tw, 6), s1 = sstep(0, L.Bw, vy), s2 = sstep(0.06, L.Zr, vy), lw = [0.2126, 0.7152, 0.0722];
  const tg = [0, 1, 2].map(c => { const hz = L.B[c] + (L.A[c] - L.B[c]) * p1, md0 = L.C[c] + (L.A[c] - L.C[c]) * 0.3 * p2, m1 = hz + (md0 - hz) * s1; return m1 + (L.D[c] - m1) * s2; });
  const lt = Math.max(tg[0] * lw[0] + tg[1] * lw[1] + tg[2] * lw[2], 1e-4), lp = pc[0] * lw[0] + pc[1] * lw[1] + pc[2] * lw[2], bo = (1 + L.Lb * Math.exp(-vy * 9) * Math.pow(tw, 3)) * (1 - L.Up * sstep(0.03, 0.3, vy) * tw * tw);
  const dp = clamp((v[0] * sd.x + v[1] * sd.y + v[2] * sd.z) / (Math.hypot(v[0], v[1], v[2]) || 1), -1, 1), an = Math.acos(dp), ti = 1 - L.Ti * (1 - Math.exp(-an * an / 0.022)) * Math.exp(-vy * 3) * tw * tw;
  const o = tg.map((c, j) => pc[j] + (c / lt * lp * bo * ti - pc[j]) * L.k), le = (o[0] * lw[0] + o[1] * lw[1] + o[2] * lw[2]) * SHU.uArtEx.value, ex = Math.max(le - L.Kn, 0), kn = (L.Kn + ex / (1 + ex * L.Gc)) / Math.max(le, L.Kn);
  return o.map(c => c * kn); }
// ---------- the light: sun, sky, haze from the physical atmosphere ----------
function cpEnvPost(el, sd, dt) {
  physSkyUpdate(); const s = [sd.x, sd.y, sd.z], turb = PSKY.turb;
  const T = physSunJS(s, turb), sunI = 3.1, sky = cpSkyline(sd), up = sstep(-1.2, 0.6, el) * sstep(sky - 0.25, sky + 0.3, el); CP.sunHid = el > 0 && el < sky + 0.3;
  SHU.uSunCol.value.setRGB(T[0] * sunI * up, T[1] * sunI * up, T[2] * sunI * up);
  { const ec = Math.max(el + 4, -2), cs = physSunJS([sd.x, Math.sin(ec * DEG), sd.z], turb), ci = lerp(1.5, 2.7, sstep(4, 24, el)) * sstep(-6, 3, el); SHU.uCloudSun.value.setRGB(cs[0] * ci + 0.05, cs[1] * ci * 0.95 + 0.04, cs[2] * ci + 0.05); }
  if (el > -2.5) { const m = Math.max(T[0], T[1], T[2], 1e-4); sunLight.color.setRGB(T[0] / m, T[1] / m, T[2] / m); sunLight.intensity = 2.4 * up * Math.min(1, m * 1.15) * (1 - 0.78 * ENV.dark); }
  // ambient: the sky's own colour, averaged over the upper hemisphere
  const zen = physSkyJS([0, 1, 0], s, turb), ring = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * TAU, e = 0.42; return physSkyJS([Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], s, turb); });
  const avg = [0, 1, 2].map(c => (zen[c] * 2 + ring.reduce((t, r) => t + r[c], 0)) / 8), night = sstep(-4, -14, el);
  hemi.color.setRGB(avg[0] * 0.85 + 0.004 * night, avg[1] * 0.85 + 0.006 * night, avg[2] * 0.85 + 0.012 * night); hemi.intensity = 1.0;
  hemi.groundColor.setRGB(avg[0] * 0.55 + T[0] * 0.08 * up, avg[1] * 0.45 + T[1] * 0.06 * up, avg[2] * 0.35 + T[2] * 0.04 * up);
  hemi.intensity = cpLookAt(el).am; SHU.uAmbCol.value.setRGB(hemi.color.r * 0.9 * hemi.intensity, hemi.color.g * 0.9 * hemi.intensity, hemi.color.b * 0.9 * hemi.intensity);
  // aerial haze takes the colour of the horizon sky in each direction
  const hs = Math.hypot(sd.x, sd.z) || 1, hx = sd.x / hs, hz = sd.z / hs, ce = Math.cos(1.5 * DEG), se = Math.sin(1.5 * DEG);
  const LK = CP.look = cpLookAt(el), U = SHU; U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con;
  U.uArtK.value = LK.k; U.uArtA.value.setRGB(...LK.A); U.uArtB.value.setRGB(...LK.B); U.uArtC.value.setRGB(...LK.C); U.uArtD.value.setRGB(...LK.D); U.uArtLb.value = LK.Lb; U.uArtGc.value = LK.Gc; U.uArtBw.value = LK.Bw; U.uArtZr.value = LK.Zr; U.uArtUp.value = LK.Up; U.uArtTi.value = LK.Ti; U.uArtKn.value = LK.Kn; U.uSunR.value = 0.0085; U.uSunGl.value = 0.35 * sstep(14, 2, el);
  const hA = cpArtSkyJS([-hx * ce, se, -hz * ce], physSkyJS([-hx * ce, se, -hz * ce], s, turb), LK, sd), hT = cpArtSkyJS([hx * ce, se, hz * ce], physSkyJS([hx * ce, se, hz * ce], s, turb), LK, sd);
  SHU.uHazeCol.value.setRGB(hA[0], hA[1], hA[2]); SHU.uHazeSun.value.setRGB(hT[0], hT[1], hT[2]); SHU.uHazeSunAmt.value = 1; SHU.uHazeDen.value = 0.00018 * (1 + ENV.dark * 3); SHU.uHazeY0.value = CP.SEA; SHU.uHazeK.value = 1 / 1400; SHU.uHazeInt.value = 1; cpCloudsEnv(el);
  SHU.uCloud.value = Math.max(SHU.uCloud.value, 0.3); SHU.uCloudSun.value.setRGB(SHU.uCloudSun.value.r * LK.cs[0], SHU.uCloudSun.value.g * LK.cs[1], SHU.uCloudSun.value.b * LK.cs[2]);
  renderer.toneMappingExposure = (el > 0 ? lerp(0.6, 0.47, sstep(0, 14, el)) : lerp(0.6, 2.2, sstep(0, -10, el))) * LK.ex * lerp(1, ENV.adapt, 0.3) * (LOC.exposure || 1); SHU.uArtEx.value = renderer.toneMappingExposure;
  { const h = ENV.hour < 12 ? ENV.hour + 24 : ENV.hour, md = dirAzEl(SEA_BEARING + 9 + (h - 21.5) * 6, clamp(13 + (h - 21.5) * 5, 6, 40)); SHU.uMoonDir.value.copy(md); if (el < -2.5) sunLight.position.copy(md).multiplyScalar(80); }
  if (CP.winU) { const hl = (hemi.color.r * 0.3 + hemi.color.g * 0.59 + hemi.color.b * 0.11) * 0.7; CP.winU.uWinL.value.set(hl, hl * 0.95, hl * 0.86); CP.winU.uWinN.value = ENV.villageF * 0.75; } if (CP.farLights) CP.farLights.material.opacity = ENV.villageF * 0.9;
  if (CP.steamMat) CP.steamMat.uniforms.uL.value.setRGB(clamp(avg[0] * 3 + T[0] * up * 0.9, 0.08, 1.2), clamp(avg[1] * 3 + T[1] * up * 0.9, 0.08, 1.2), clamp(avg[2] * 3 + T[2] * up * 0.9, 0.1, 1.2));
}
// ---------- per-frame life ----------
function cpUpdate(dt) {
  const t = ENV.time; CP.u.uGust.value = clamp(0.5 + 0.5 * Math.sin(t * 0.21) * Math.sin(t * 0.077 + 1.3) + 0.35 * Math.max(0, Math.sin(t * 0.53 + 2.0)) ** 6, 0, 1.2);
  for (const m of CP.steamM) m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z);
  cpBoatsUpdate(dt);
  if (CP.auto && !ENV.sunset && ENV.hour > 22.3) { ENV.rate = 0; }
}
// ---------- sound: cicadas, the sea far below, gulls, the espresso machine, a boat across the bay ----------
const CPS = {};
function cpSoundInit(c, loop) {
  const out = (pos, ref) => { const p = sndPanner(pos[0], pos[1], pos[2], ref); p.connect(SND.amb); return p; };
  CPS.cic = [[-28, -6, -18], [30, -12, -26], [-20, -4, 26], [18, -20, 8]].map((pos, i) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 4500 + i * 230; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 5100 + i * 180; bp.Q.value = 4;
    const am = c.createGain(); am.gain.value = 0; const lfo = c.createOscillator(); lfo.frequency.value = 38 + i * 4; const lg = c.createGain(); lg.gain.value = 0.5; lfo.connect(lg); lg.connect(am.gain); const g = c.createGain(); g.gain.value = 0; o.connect(bp); bp.connect(am); am.connect(g); g.connect(out(pos, 18)); o.start(); lfo.start(); return g; });
  CPS.sea = [[-20, CP.SEA, -70], [40, CP.SEA, -40]].map(pos => { const s = loop(SND.pink), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 110; const g = c.createGain(); g.gain.value = 0; s.connect(hp); hp.connect(lp); lp.connect(g); g.connect(out(pos, 70)); return { g, lp }; });
  { const s = loop(SND.noise), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2400; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7500; const g = c.createGain(); g.gain.value = 0; s.connect(hp); hp.connect(lp); lp.connect(g); g.connect(out([-1, 3, -3.6], 6)); CPS.leaves = g; }
  { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 74; const o2 = c.createOscillator(); o2.type = 'square'; o2.frequency.value = 37.5; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; const g = c.createGain(); g.gain.value = 0; o.connect(lp); o2.connect(lp); lp.connect(g); CPS.boatP = out([0, CP.SEA, -400], 120); g.connect(CPS.boatP); o.start(); o2.start(); CPS.boat = { g, o }; }
  CPS.next = { gull: 0, esp: 0 }; }
function cpSoundUpdate(t) { if (!CPS.cic) return; const el = ENV.el, day = sstep(-3, 8, el) * (1 - ENV.rain), gust = CP.u.uGust.value;
  CPS.cic.forEach((g, i) => g.gain.setTargetAtTime(0.016 * day * (0.55 + 0.45 * Math.sin(ENV.time * (0.05 + i * 0.013) + i * 2)), t, 0.8));
  CPS.sea.forEach((s, i) => { const sg = 0.5 + 0.5 * Math.sin(ENV.time * 0.13 + i * 2.1) * Math.sin(ENV.time * 0.051 + i); s.g.gain.setTargetAtTime(0.36 * (0.45 + 0.55 * sg), t, 0.6); s.lp.frequency.setTargetAtTime(380 + 420 * sg, t, 0.6); });
  CPS.leaves.gain.setTargetAtTime(0.012 * gust * gust, t, 0.3);
  let near = null, nd = 1e9; for (const b of CP.boats || []) if (b.m.visible && b.type === 'motor') { const d = b.m.position.length(); if (d < nd) { nd = d; near = b; } }
  if (near) { sndSetPos(CPS.boatP, near.m.position.x, near.m.position.y, near.m.position.z); CPS.boat.g.gain.setTargetAtTime(0.05, t, 1.5); CPS.boat.o.frequency.setTargetAtTime(70 + near.v * 2, t, 1); } else CPS.boat.g.gain.setTargetAtTime(0, t, 1.5); }
function cpGull(t, x, y, z) { const c = SND.ctx, p = sndPanner(x, y, z, 14); p.connect(SND.amb); const n = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) { const t0 = t + i * rnd(0.32, 0.45), o = c.createOscillator(); o.type = 'sawtooth'; const f0 = rnd(1500, 1900); o.frequency.setValueAtTime(f0 * 0.75, t0); o.frequency.linearRampToValueAtTime(f0, t0 + 0.06); o.frequency.exponentialRampToValueAtTime(f0 * 0.55, t0 + 0.3);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 2.5; const g = c.createGain(); env(g, t0, 0.03, 0.05, 0.3); o.connect(bp); bp.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 0.4); } }
function cpEspresso(t) { const c = SND.ctx, p = sndPanner(0.35, 1.2, 5.85, 3); p.connect(SND.amb);
  { const s = c.createBufferSource(); s.buffer = SND.noise; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3200; bp.Q.value = 0.8; const g = c.createGain(); env(g, t, 0.15, 0.05, 2.2); s.connect(bp); bp.connect(g); g.connect(p); s.start(t, Math.random() * 2); s.stop(t + 2.6); }
  for (let i = 0; i < 9; i++) { const tt = t + 2.4 + i * rnd(0.08, 0.2), s = c.createBufferSource(); s.buffer = SND.noise; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = rnd(250, 600); bp.Q.value = 3; const g = c.createGain(); env(g, tt, 0.01, 0.04, 0.12); s.connect(bp); bp.connect(g); g.connect(p); s.start(tt, Math.random() * 2); s.stop(tt + 0.2); } }
function cpSoundTick(t) { const N = CPS.next; if (!N) return;
  if (t > N.gull && ENV.el > -4) { const a = rnd(-1.4, 1.4); cpGull(t + 0.05, Math.sin(a) * rnd(25, 70), rnd(-20, 30), -Math.cos(a) * rnd(25, 80)); N.gull = t + rnd(14, 45); }
  if (t > N.esp) { if (N.esp) cpEspresso(t + 0.05); N.esp = t + rnd(50, 120); } }
// ---------- viewpoints ----------
function cpSpots() { return [
  { id: 'cp-table', name: 'Your table', cap: 'Under the bougainvillea with an espresso and a lemon granita, facing the Faraglioni.', p: [CP.table[0], CP.table[1] + 0.62], y: 1.28, look: [-8, -62, -480], walk: [CP.table[0], CP.table[1] + 1.15], seat: true },
  { id: 'cp-parapet', name: 'The stone balustrade', cap: 'The cliffs dropping to clear turquoise water, and the boats far below.', p: [6.55, -5.75], y: 1.62, look: [-40, -75, -260] },
  { id: 'cp-lemons', name: 'The lemon trees', cap: 'Ripe lemons, glossy leaves, rosemary and jasmine against the old villa wall.', p: [-5.0, 3.5], y: 1.62, look: [-6.3, 1.45, 3.6] },
  { id: 'cp-counter', name: 'The café counter', cap: 'The espresso machine, cups warming on top and a little case of pastries.', p: [0.1, 4.55], y: 1.62, look: [0.35, 1.15, 6.0] }]; }
function cpPlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  g.fillStyle = '#2a6a9a'; g.fillRect(0, 0, W, H); { const [a, b] = T(-7.2, -6.4); g.fillStyle = '#c8784c'; g.fillRect(a, b, 14.8 * PLAN.ppm, 12.6 * PLAN.ppm); } { const [a, b] = T(-8, -7); g.fillStyle = '#efe6d4'; g.fillRect(a, b, 0.8 * PLAN.ppm, 14 * PLAN.ppm); }
  { const [a, b] = T(-7.0, -6.1); g.fillStyle = 'rgba(200,40,140,0.45)'; g.fillRect(a, b, 12.9 * PLAN.ppm, 4.9 * PLAN.ppm); } PLAN.img = cv; return cv; }
function cpWalk(x, z) { return x > -6.95 && x < 7.3 && z > -6.05 && z < 5.4; }
// ---------- no on-screen controls here: a long press brings them back for a few seconds ----------
function cpCleanUI() { document.body.classList.add('clean'); if (CP.cleanInit) return; CP.cleanInit = true; setTimeout(() => { if (document.body.classList.contains('clean')) toast('Tap the small button at the top right, or press and hold the view, to show the controls'); }, 1800); let t0 = 0, x0 = 0, y0 = 0, tm = null; const cv = renderer.domElement;
  cv.addEventListener('pointerdown', e => { t0 = performance.now(); x0 = PTR_LAST.x = e.clientX; y0 = PTR_LAST.y = e.clientY; clearTimeout(tm); CP.lp = false; tm = setTimeout(() => { if (Math.hypot(PTR_LAST.x - x0, PTR_LAST.y - y0) < 16) { CP.lp = true; cpToggleUI(); } }, 600); });
  cv.addEventListener('pointermove', e => { PTR_LAST.x = e.clientX; PTR_LAST.y = e.clientY; }); cv.addEventListener('pointerup', e => { clearTimeout(tm); if (!CP.lp && performance.now() - t0 > 700 && Math.hypot(e.clientX - x0, e.clientY - y0) < 12) cpToggleUI(); CP.lp = true; }); cv.addEventListener('pointercancel', () => clearTimeout(tm));
  // Android treats a held finger as a long press (context menu) at about half a second and cancels the touch, so that counts too
  cv.addEventListener('contextmenu', e => { e.preventDefault(); if (!CP.lp && Math.hypot(PTR_LAST.x - x0, PTR_LAST.y - y0) < 16) { CP.lp = true; clearTimeout(tm); cpToggleUI(); } });
  const ub = document.getElementById('uiBtn'); if (ub) ub.onclick = e => { e.stopPropagation(); cpToggleUI(); };
  addEventListener('keydown', e => { if (e.key === 'u' || e.key === 'U') cpToggleUI(); }); }
const PTR_LAST = { x: 0, y: 0 };
function cpToggleUI() { const b = document.body; if (b.classList.contains('clean')) { b.classList.remove('clean'); clearTimeout(CP.uiT); CP.uiT = setTimeout(() => { if (!document.querySelector('.sheet.open')) b.classList.add('clean'); }, 9000); } else b.classList.add('clean'); }
defineLoc({
  id: 'capri', name: 'Capri, Italy', short: 'A café above the Faraglioni', brand: 'Capri', title: 'Capri · La Dolce Vita',
  blurb: 'An espresso under the bougainvillea, boats passing the Faraglioni and a sunset over the Mediterranean.',
  lat: 40.548, lon: 14.243, tz: 2, bearing: 222, doy: 178, startHour: 16.75, weather: 'clear', exposure: 1.0, morningHour: 9.5,
  site: { x0: -14, z0: -8, x1: 9, z1: 13 }, nav: { x0: -7.2, z0: -6.4, nx: 60, nz: 52 }, plan: { x0: -8, z0: -7, x1: 9, z1: 7 },
  spotIds: ['cp-table', 'cp-parapet', 'cp-lemons', 'cp-counter'], surfaceY: () => 0, walkable: (x, z) => cpWalk(x, z),
  stages: [['Unpacking the photo textures', 4, () => cpTexLoad()],
    ['Mixing the plaster', 8, () => { genCpTex(); genWaterNormal(); genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); genRattan(); makeMaterials(); makeCpMaterials(); makeCpMaterials2(); cpPhotoMats(); physSkyInit(); }],
    ['Raising the Faraglioni', 12, () => { buildCpStacks(); buildCpCoastTex(); buildCpTerrain(); buildCpWest(); }],
    ['Filling the sea', 6, () => { buildCpSea(); buildCpBoats(); buildCpSails(); buildCpDistant(); buildCpClouds(); }],
    ['Building the terrace', 10, () => { buildCpAll(); buildCpSlopes(); buildCpHouses(); cpEffects(); }]],
  afterMerge: () => { }, update: dt => cpUpdate(dt), spots: () => cpSpots(),
  seats: () => [{ id: 'main', label: 'Your table under the pergola', spot: 'cp-table' }],
  start: () => { camera.far = 50000; camera.updateProjectionMatrix(); setMode('walk'); WALK.x = CP.table[0]; WALK.z = CP.table[1] + 1.15; WALK.y = 1.6; WALK.yaw = 0; WALK.pitch = 0; WALK.seat = null; TOUR.i = 0; cpCleanUI();
    if (!SCENV.QA) { sitAt({ p: [CP.table[0], CP.table[1] + 0.62], y: 1.28, look: [-8, -62, -480], walk: [CP.table[0], CP.table[1] + 1.15] }); ENV.sunset = null; ENV.hour = 16.75; ENV.rate = 0.0052; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: '', groupNames: { string: 'Festoon lights', lanterns: 'Table lamps', barlamps: 'Wall lanterns' },
  sunsetLede: 'Sit under the pergola and watch the light turn gold over the Faraglioni.', music: 'none', ambience: 'capri',
  soundInit: (c, loop) => cpSoundInit(c, loop), soundUpdate: t => cpSoundUpdate(t), soundTick: t => cpSoundTick(t),
  murmurPos: () => [-9.4, 1.5, 1.6], clinkSpots: () => [[0.2, 1.0, 5.6], [-3.1, 0.8, 0.7], [3.5, 0.8, -0.35]],
  plights: [['cpStr1', 7, 0, 1.0, 0xffc890], ['cpStr2', 7, 0, 1.0, 0xffc890], ['cpLampL', 6, 3, 0.7], ['cpLampB', 6, 3, 0.7], ['cpCounter', 5, 3, 0.32], ['cpTable', 2.5, 1, 0.28]],
  envPost: (el, sd, dt) => cpEnvPost(el, sd, dt), qaKeys: [['terrace middle', [0.5, -1.0]], ['main table', [-0.7, -3.3]], ['lemon trees', [-5.0, 3.5]], ['counter', [0.1, 4.5]]], qaWalk: [0.5, -1.0],
  rainCover: () => [CP.perg.x0, CP.perg.z0, CP.perg.x1, CP.perg.z1, CP.perg.y], planImage: () => cpPlanImage(), recenterYaw: 0, shadowR: 11, lightsEl: 0
});
