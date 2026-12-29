// ===================== 26 SILOM SOI 4: PHOTOGRAPHIC CROWD FROM THE USER'S CUT-OUTS =====================
const BKP_VS = `attribute vec3 iPos; attribute vec4 iRectA; attribute vec4 iRectB; attribute vec2 iSize; attribute vec3 iTint; attribute vec4 iMisc; attribute vec4 iAnim; attribute vec3 iLpx; attribute vec3 iLnx; attribute vec3 iLpz; attribute vec3 iLnz; attribute vec3 iLtop;
uniform float uT; uniform float uRain; varying vec2 vUvA; varying vec2 vUvB; varying float vMix; varying vec3 vTint; varying float vHide; varying float vFog; varying vec3 vRimR; varying vec3 vRimL; varying vec3 vFill; varying vec3 vTop; varying float vDu; varying float vDv;
vec3 bkLf(vec3 d){ return iLpx * max(d.x, 0.0) + iLnx * max(-d.x, 0.0) + iLpz * max(d.z, 0.0) + iLnz * max(-d.z, 0.0); }
void main(){ vec2 d = cameraPosition.xz - iPos.xz; float y0 = iMisc.x, uf = 0.0;
  if (iAnim.w > 0.5 && dot(d, vec2(sin(y0), cos(y0))) < 0.0) { y0 += 3.14159265; uf = 1.0; }
  float yaw = atan(d.x, d.y); float dl = mod(yaw - y0 + 3.14159265, 6.2831853) - 3.14159265; yaw = y0 + clamp(dl, -0.95, 0.95);
  vec3 r = vec3(cos(yaw), 0.0, -sin(yaw)); float ph = iMisc.w, bob = iMisc.z * abs(sin(uT * 6.4934 + ph)), sway = sin(uT * 1.2 + ph * 3.0) * 0.008 * position.y;
  vec3 wp = iPos + r * (position.x * iSize.x + sway) + vec3(0.0, position.y * iSize.y * (1.0 + 0.004 * sin(uT * 1.5 + ph)) + bob, 0.0);
  vec3 nn = vec3(sin(yaw), 0.0, cos(yaw)), bk = bkLf(-nn); vRimR = bkLf(r) + bk * 0.5; vRimL = bkLf(-r) + bk * 0.5; vFill = bkLf(nn); vTop = iLtop; vDu = (iRectA.z - iRectA.x) * (uf > 0.5 ? -0.035 : 0.035); vDv = (iRectA.w - iRectA.y) * 0.018;
  float u = abs(uf - uv.x); vUvA = vec2(mix(iRectA.x, iRectA.z, u), mix(iRectA.y, iRectA.w, uv.y)); vUvB = vec2(mix(iRectB.x, iRectB.z, u), mix(iRectB.y, iRectB.w, uv.y));
  float L = iAnim.x + iAnim.y; vMix = 0.0; if (iAnim.y > 0.0) { float c = mod(uT + ph * 3.0, L), dz = iAnim.z; vMix = smoothstep(iAnim.x - dz, iAnim.x, c) * (1.0 - smoothstep(L - dz, L, c)); }
  vTint = iTint; vHide = max(iMisc.y * uRain, 1.0 - step(0.75, length(d))); vFog = 1.0 - exp(-length(wp - cameraPosition) * 0.016);
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`;
const BKP_FS = `uniform sampler2D uMap; uniform vec3 uFogC; uniform float uBright; varying vec2 vUvA; varying vec2 vUvB; varying float vMix; varying vec3 vTint; varying float vHide; varying float vFog; varying vec3 vRimR; varying vec3 vRimL; varying vec3 vFill; varying vec3 vTop; varying float vDu; varying float vDv;
void main(){ if (vHide > 0.5) discard; vec4 a = texture2D(uMap, vUvA), b = texture2D(uMap, vUvB); vec4 c = mix(vec4(a.rgb * a.a, a.a), vec4(b.rgb * b.a, b.a), vMix);
  float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), th = mix(0.5, n, 4.0 * vMix * (1.0 - vMix)); if (c.a < th) discard;
  vec3 base = c.rgb / max(c.a, 0.001); vec2 uvD = vMix < 0.5 ? vUvA : vUvB; float eR = 1.0 - texture2D(uMap, uvD + vec2(vDu, 0.0)).a, eL = 1.0 - texture2D(uMap, uvD - vec2(vDu, 0.0)).a, eT = 1.0 - texture2D(uMap, uvD + vec2(0.0, vDv)).a;
  vec3 rim = min(eR * vRimR + eL * vRimL + eT * vTop, vec3(0.8)); rim = mix(vec3(dot(rim, vec3(0.3, 0.55, 0.15))), rim, 0.6); vec3 fl = mix(vec3(dot(vFill, vec3(0.3, 0.55, 0.15))), vFill, 0.5); vec3 lit = base * (vTint * uBright * 0.62 + fl * 0.5) + rim * base * 0.5;
  gl_FragColor = vec4(mix(lit, uFogC, vFog * 0.7), 1.0); }`;
// pose pairs from the second sheet: [first pose, second pose, kind]
const BK_PAIRS = { q00: ['q01', 'sip'], q02: ['q03', 'talk'], q04: ['q05', 'shift'], q06: ['q07', 'sip'], q10: ['q11', 'glance'], q12: ['q13', 'glance'], q14: ['q15', 'glance'], q16: ['q17', 'glance'],
  q30: ['q31', 'sip'], q32: ['q33', 'dance'], q34: ['q35', 'sip'], q36: ['q37', 'dance'], q40: ['q41', 'dance'], q42: ['q43', 'shift'], q44: ['q45', 'sip'], q46: ['q47', 'dance'] };
function bkPairTiming(kind, R) { const r = (a, b) => a + R() * (b - a); switch (kind) { case 'sip': return [r(5, 9), r(1.8, 2.6), 0.35]; case 'talk': return [r(4, 7), r(2, 3), 0.3]; case 'shift': return [r(6, 9), r(5, 8), 0.6];
  case 'glance': return [r(6, 11), r(2, 3.5), 0.4]; case 'dance': return [0.968 * (1 + Math.floor(R() * 2)), 0.968, 0.12]; } return [1, 0, 0.1]; }
function bkPhotoCrowd() { const F = BK_PHOTO.figs, byId = Object.fromEntries(F.map(f => [f.id, f])), R = bkRng(31337), items = [];
  const tex = new THREE.TextureLoader().load(BK_PHOTO.atlas); tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = Math.min(4, MAXANISO);
  const staff = new Set(['p14', 'p05', 'p17']), pool = F.filter(f => f.id[0] === 'p' && !staff.has(f.id)).map(f => f.id); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  let pi = 0; const next = () => pool[pi++ % pool.length], face = (x, z, px, pz) => Math.atan2(px - x, pz - z);
  const add = (id, x, z, o) => { o = o || {}; const f = byId[id], pr = BK_PAIRS[id], s = o.s || (0.95 + R() * 0.1), flip = o.flip !== undefined ? o.flip : (id[0] === 'p' && pi > pool.length && R() < 0.5);
    items.push({ f, fb: pr ? byId[pr[0]] : f, anim: pr ? bkPairTiming(pr[1], R) : [1, 0, 0.1], two: o.two ? 1 : 0, x, y: o.y || 0, z, s, flip, yaw: o.yaw !== undefined ? o.yaw : face(x, z, -2.6, -1.0), tint: o.tint || [1, 1, 1], rain: o.rain ? 1 : 0, bob: o.bob || 0, noShadow: !!o.noShadow }); };
  const warm = [1.08, 0.94, 0.86], pink = [1.08, 0.82, 1.04], red = [1.1, 0.72, 0.72], blue = [0.9, 0.92, 1.1], lane = [1.0, 0.92, 1.04];
  // your bar: seated drinkers at the left-hand tables, a toast and a sip on the terrace, regulars leaning on the counter, the bartender
  add('q02', -5.03, -2.2, { yaw: PI / 2, tint: warm, flip: true }); add('q06', -6.63, -2.35, { yaw: PI / 2, tint: warm, flip: true });
  add('q30', -4.2, -1.62, { tint: warm }); if (typeof BK_MEN === 'undefined') add('q34', 0.55, -2.65, { tint: warm, rain: 1 }); add(next(), -6.3, -1.85, { tint: warm });
  for (const [x, z] of [[-1.55, -3.7], [-2.35, -3.95]]) add(next(), x, z, { tint: blue });
  add('q10', -5.22, -4.6, { yaw: 0, tint: blue }); add('q14', -2.92, -4.6, { yaw: 0, tint: blue });
  add('p05', -3.2, -5.85, { yaw: 0, tint: [1.1, 0.96, 0.88] });
  // Prism: seated on its stools, a crowd dancing inside, two regulars at the counter, the barman
  add('q00', -2.1, 3.07, { yaw: PI, tint: pink, rain: 1 }); add('q04', 1.8, 3.07, { yaw: PI, tint: pink, rain: 1 }); add(next(), -1.0, 3.1, { tint: pink, yaw: face(-1.0, 3.1, -1.5, -2.0) }); add(next(), 2.8, 3.1, { tint: pink, yaw: face(2.8, 3.1, -1.5, -2.0) });
  add('q36', -0.2, 4.25, { yaw: PI, tint: pink, bob: 0.012 }); add('q32', 1.2, 4.6, { yaw: PI, tint: pink, bob: 0.012 });
  for (const [x, z] of [[-1.7, 4.5], [-0.8, 4.9], [2.1, 4.95], [0.7, 4.95]]) add(next(), x, z, { tint: pink, yaw: PI, bob: 0.018 });
  add('q12', -0.9, 5.12, { yaw: PI, tint: pink }); add('q16', 1.7, 5.12, { yaw: PI, tint: pink });
  add('p17', 0.6, 6.05, { yaw: PI, tint: pink });
  // Red Room: the doorman, a man leaning on the wall shelf, the queue
  add('p14', 6.0, 2.95, { yaw: PI * 1.1, tint: red }); add('q12', 3.75, 3.02, { yaw: PI, tint: red, flip: true });
  for (const [x, z] of [[4.75, 2.3], [5.35, 2.15], [6.75, 2.3]]) add(next(), x, z, { tint: red, rain: 1, yaw: face(x, z, 5.0, 4.0) });
  // inside every glowing bar front: patrons in from the street, someone behind the counter, lit by the room's own colour
  const inPool = pool.concat(['q30', 'q34', 'q36', 'q32', 'q44']); let ii = 0; const inNext = () => inPool[(ii++ * 7 + 3) % inPool.length];
  for (const [xc, zb, w, sd, g] of BK.imps) { const c = new THREE.Color(g), tn = [0.42 + 0.5 * c.r, 0.42 + 0.5 * c.g, 0.42 + 0.5 * c.b].map(v => v * 0.78), zf = sd * 3.4, half = Math.max(0.3, (w - 0.6) / 2), n = w > 4 ? 3 + Math.floor(R() * 2) : 2;
    for (let k = 0; k < n; k++) { const x = xc - half + (k + 0.5) * (2 * half / n) + (R() - 0.5) * 0.4, depth = 0.55 + R() * 0.8; add(inNext(), x, zf + sd * depth, { yaw: sd < 0 ? 0 : PI, tint: tn, flip: R() < 0.5, bob: R() < 0.3 ? 0.012 : 0, noShadow: false }); }
    if (R() < 0.6) add(inNext(), xc + (R() - 0.5) * half, zf + sd * 2.35, { yaw: sd < 0 ? 0 : PI, tint: tn.map(v => v * 0.85), flip: R() < 0.5, noShadow: true }); }
  for (const [x, z] of [[4.75, 4.3], [5.25, 4.2]]) add(inNext(), x, z, { yaw: PI, tint: [0.95, 0.42, 0.42], bob: 0.014, noShadow: true });
  // balconies: people leaning on the low walls above the bars
  const bal = (side) => { const out = []; let x = side > 0 ? 11.4 : 13, k = 0; while (x < 70) { const w = 4 + hashI(k, side > 0 ? 7 : 5, side > 0 ? 43 : 41) * 1.6; if (k % 3 === (side > 0 ? 1 : 0)) out.push([x, x + w]); x += w; k++; } return out; }, sB = bal(1)[0], nB = bal(-1)[0];
  const balc = [[-6.55, 4.03, -1, 'q42', 0], [-0.95, 4.03, -1, 'q44', 0], [-1.4, 7.13, 1, 'q40', 0], [1.9, 7.13, 1, 'q46', 0], [sB[0] + 1.2, 7.13, 1, 'q44', 1], [sB[1] - 1.3, 7.13, 1, 'q42', 1], [nB[0] + 1.3, 7.13, -1, 'q40', 1], [nB[1] - 1.2, 7.13, -1, 'q46', 1]];
  balc.forEach(([x, y, sd, id, fl], k) => { const s = 0.97 + R() * 0.06; add(id, x, sd * 2.6, { y: y + (1.78 - byId[id].h) * s, s, yaw: sd < 0 ? 0 : PI, tint: k < 2 ? warm : [0.95, 0.85, 1.0], rain: 1, noShadow: true, flip: !!fl }); });
  // the lane: a few groups, then clusters all the way down the soi, kept clear of the walkers' path
  for (const [x, z] of [[4.9, 1.75], [5.5, 1.62], [6.6, -2.05], [7.3, -1.75]]) add(next(), x, z, { tint: lane, rain: 1 });
  for (let q = 0; q < 26; q++) { const cx = 9 + q * 2 + R() * 1.6, sd = R() < 0.5 ? -1 : 1, edge = R() < 0.7, cz = edge ? sd * (2.0 + R() * 0.8) : sd * (1.4 + R() * 0.4), n = 1 + Math.floor(R() * 3.6), far = clamp((cx - 9) / 50, 0, 1), sh = 0.98 - 0.3 * far;
    for (let k = 0; k < n; k++) { const a = R() * TAU, r = n > 1 ? 0.38 + R() * 0.32 : 0, x = cx + Math.cos(a) * r, z = clamp(cz + Math.sin(a) * r * 0.8, -2.9, 2.9); add(next(), x, z, { tint: [sh * (1 + 0.08 * sd), sh * 0.9, sh * (1.04 - 0.08 * sd)], rain: 1, yaw: n > 1 ? face(x, z, cx, cz) + (R() - 0.5) * 0.6 : face(x, z, -2.6, 0), bob: R() < 0.2 ? 0.015 : 0 }); } }
  // eight men strolling the lane, always seen facing the way they walk
  BKC.pw = []; for (let i = 0; i < 8; i++) { const dir = i % 2 ? -1 : 1; BKC.pw.push({ i: items.length, x: 17 + R() * 43, z: (R() - 0.5) * 1.5, v: dir * (1.1 + R() * 0.3), zo: 0 }); add('q2' + i, 0, 0, { tint: lane, rain: 1, yaw: dir > 0 ? 0 : PI, bob: 0.022, two: true, flip: false }); }
  // one instanced mesh for everyone
  const n = items.length, g = bkSpriteGeo(false), A = (k, sz) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * sz), sz); g.setAttribute(k, a); return a; };
  const pos = A('iPos', 3), ra = A('iRectA', 4), rb = A('iRectB', 4), size = A('iSize', 2), tint = A('iTint', 3), misc = A('iMisc', 4), anim = A('iAnim', 4), LA = ['iLpx', 'iLnx', 'iLpz', 'iLnz', 'iLtop'].map(k => A(k, 3));
  const setL = (i, x, y, z) => bkLightAt(x, y, z).forEach((v, k) => LA[k].setXYZ(i, v[0], v[1], v[2]));
  const setR = (att, i, r, flip) => { if (flip) att.setXYZW(i, r[2], r[1], r[0], r[3]); else att.setXYZW(i, r[0], r[1], r[2], r[3]); };
  items.forEach((it, i) => { pos.setXYZ(i, it.x, it.y, it.z); setR(ra, i, it.f.r, it.flip); setR(rb, i, it.fb.r, it.flip); size.setXY(i, it.f.w * it.s, it.f.h * it.s); tint.setXYZ(i, ...it.tint); misc.setXYZW(i, it.yaw, it.rain, it.bob, R() * 6.28); anim.setXYZW(i, it.anim[0], it.anim[1], it.anim[2], it.two); setL(i, it.x, it.y + 1.3, it.z); });
  g.instanceCount = n; const m = new THREE.ShaderMaterial({ uniforms: { uMap: { value: tex }, uT: SHU.uTime, uRain: BKC.rainU, uFogC: { value: new THREE.Color(0.045, 0.026, 0.045) }, uBright: { value: 1.0 } }, vertexShader: BKP_VS, fragmentShader: BKP_FS, side: THREE.DoubleSide, transparent: true });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh); BKC.photo = { mesh, pos, LA, setL }; BKC.bill = BKC.photo; BKC.items = items;
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: bkShadowTex(), transparent: true, depthWrite: false }), n), o = new THREE.Object3D();
  items.forEach((it, i) => { o.position.set(it.x, it.y + 0.015, it.z); const w = it.noShadow ? 1e-4 : clamp(it.f.w * 0.75, 0.45, 0.8); o.scale.set(w, 1, w * 0.7); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.frustumCulled = false; im.renderOrder = 1; scene.add(im); BKC.shadows = im; }
function bkPhotoUpdate(dt) { BKC.rainU.value = ENV.rain > 0.4 ? 1 : 0; const pos = BKC.photo.pos, sm = BKC.shadows, o = new THREE.Object3D(), cx = camera.position.x, cz = camera.position.z;
  for (const w of BKC.pw) { w.x += w.v * dt; if (w.x > 60) w.x = 17; if (w.x < 17) w.x = 60;   // painted walkers only far off: near you they slide
   
    const near = Math.abs(w.x - cx) < 2.2 && Math.abs(w.z + w.zo - cz) < 1.0, want = near ? (w.z + w.zo >= cz ? cz + 1.05 - w.z : cz - 1.05 - w.z) : 0; w.zo += (want - w.zo) * Math.min(1, dt * 2.5); const zz = clamp(w.z + w.zo, -1.3, 1.3);
    pos.setXYZ(w.i, w.x, 0, zz); if (((BK.lf = (BK.lf || 0) + 1) + w.i) % 6 === 0) BKC.photo.setL(w.i, w.x, 1.3, zz); o.position.set(w.x, 0.015, zz); const s = BKC.rainU.value ? 1e-4 : 0.6; o.scale.set(s, 1, s * 0.7); o.updateMatrix(); sm.setMatrixAt(w.i, o.matrix); }
  pos.needsUpdate = true; sm.instanceMatrix.needsUpdate = true; for (const a of BKC.photo.LA) a.needsUpdate = true; }

