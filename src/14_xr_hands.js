// ===================== 14 XR HANDS: A SKIN FOR THE TRACKED HANDS =====================
// Until now a tracked hand was 25 pale balls. A glass held between floating balls looks like nothing is holding it, so the hand gets a
// surface: one soft-joined shape is sculpted once (round cones along the bones, a skin drawn over them), and each frame every vertex
// follows the one or two bones nearest to it. The bones' frames come from the joints' POSITIONS only (never from their rotations, which
// headsets define differently for the thumb), worked out by the same function for the sculpted pose and for the live one.
// Panel, Settings, "Hands": Hands / Dots (remembered as xr-hands).
const XH_J = ['wrist', 'thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'].concat(...['index', 'middle', 'ring', 'pinky'].map(f => ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].map(p => f + '-finger-' + p)));
// a relaxed open right hand, palm down, fingers along -z: metres from the wrist, in the order of XH_J
const XH_REST = [[0, 0, 0], [-0.024, -0.014, -0.030], [-0.044, -0.022, -0.062], [-0.060, -0.027, -0.091], [-0.071, -0.030, -0.113],
  [-0.019, 0, -0.036], [-0.025, 0.002, -0.096], [-0.031, 0.001, -0.135], [-0.034, -0.002, -0.160], [-0.036, -0.004, -0.181], [-0.002, 0.002, -0.036], [-0.002, 0.004, -0.097], [-0.002, 0.003, -0.142], [-0.002, 0, -0.170], [-0.002, -0.002, -0.192],
  [0.013, 0.001, -0.036], [0.019, 0.001, -0.090], [0.025, 0.000, -0.131], [0.028, -0.002, -0.158], [0.030, -0.004, -0.179], [0.026, -0.003, -0.034], [0.038, -0.004, -0.080], [0.049, -0.005, -0.112], [0.054, -0.006, -0.132], [0.058, -0.007, -0.151]];
// bones: [from joint, to joint, radius at each end]
const XH_B = [[1, 2, 0.0165, 0.0115], [2, 3, 0.0115, 0.0098], [3, 4, 0.0098, 0.0078]].concat(...[[5, 0.0092], [10, 0.0096], [15, 0.0090], [20, 0.0080]].map(([k, r]) => [[k, k + 1, 0.0135, r * 1.12], [k + 1, k + 2, r * 1.08, r * 0.96], [k + 2, k + 3, r * 0.96, r * 0.86], [k + 3, k + 4, r * 0.86, r * 0.72]])).concat([[0, 10, 0.021, 0.0175]]);
const XH = { style: null, mesh: {}, rest: {}, F: [], P: null };
function xhStyle(v) { if (v) { XH.style = v; try { localStorage.setItem('xr-hands', v); } catch (e) { } } if (!XH.style) { try { XH.style = localStorage.getItem('xr-hands') || 'hand'; } catch (e) { XH.style = 'hand'; } } return XH.style; }
const _hs = new THREE.Vector3(), _hu = new THREE.Vector3(), _hd = new THREE.Vector3(), _hl = new THREE.Vector3(), _ht = new THREE.Vector3(), _hn = new THREE.Vector3();
// every bone's frame from 25 joint positions: along the bone, sideways across the palm (the axis fingers bend about), and up. The thumb
// bends about another axis: a direction it never points along, fixed in the palm.
function xhFrames(P, out, k) {
  _hl.copy(P[21]).sub(P[6]).normalize(); _hd.copy(P[11]).sub(P[0]).normalize(); _hn.copy(_hl).cross(_hd).normalize();     // across the palm, along it, its normal
  _ht.copy(_hl).multiplyScalar(0.85).addScaledVector(_hd, -0.45).normalize();
  XH_B.forEach((b, i) => { const m = out[i] || (out[i] = new THREE.Matrix4()), d = _hu.copy(P[b[1]]).sub(P[b[0]]); if (d.lengthSq() < 1e-8) d.copy(_hd); d.normalize(); const r = i < 3 ? _ht : _hl, dx = d.x, dy = d.y, dz = d.z;
    _hs.copy(r).addScaledVector(d, -r.dot(d)); if (_hs.lengthSq() < 1e-5) _hs.copy(_hn).cross(d); _hs.normalize(); const ux = dy * _hs.z - dz * _hs.y, uy = dz * _hs.x - dx * _hs.z, uz = dx * _hs.y - dy * _hs.x, o = P[b[0]], e = m.elements;
    e[0] = _hs.x * k; e[1] = _hs.y * k; e[2] = _hs.z * k; e[3] = 0; e[4] = ux * k; e[5] = uy * k; e[6] = uz * k; e[7] = 0; e[8] = dx * k; e[9] = dy * k; e[10] = dz * k; e[11] = 0; e[12] = o.x; e[13] = o.y; e[14] = o.z; e[15] = 1; });
  return out; }
// the skin: surface nets over a smooth union of round cones (about 60 ms, once a session)
function xhSculpt() {
  const R = XH_REST, cone = (p, i) => { const [a, b, r0, r1] = XH_B[i], A = R[a], B = R[b], dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], t = clamp(((p[0] - A[0]) * dx + (p[1] - A[1]) * dy + (p[2] - A[2]) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1), x = p[0] - A[0] - dx * t, y = p[1] - A[1] - dy * t, z = p[2] - A[2] - dz * t; return Math.hypot(x, y, z) - lerp(r0, r1, t); };
  const sm = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); };
  // each finger on its own first, then joined to the palm; two fingers never melt into each other
  const palm = [3, 7, 11, 15, 19], F = [[0, 1, 2], [4, 5, 6], [8, 9, 10], [12, 13, 14], [16, 17, 18]];
  const f = (x, y, z) => { const p = [x, y, z]; let d = 9; for (const i of palm) d = sm(d, cone(p, i), 0.017);
    { const a = R[0], t = clamp((z - a[2]) / 0.062, 0, 1), q = Math.hypot((x - a[0]) / 1.28, (y - a[1] + 0.001) / 0.86) - lerp(0.0205, 0.0225, t); d = sm(d, Math.max(q, z - 0.062, -0.012 - z), 0.018); }     // the wrist and a little of the arm
    { const q = Math.hypot((x + 0.026) / 1, (y + 0.013) / 0.8, (z + 0.046) / 1.7) - 0.0165; d = sm(d, q * 0.85, 0.014); }                                          // the ball of the thumb
    let e = 9; for (const g of F) { let c = 9; for (const i of g) c = sm(c, cone(p, i), 0.004); e = Math.min(e, sm(d, c, 0.0085)); } return e; };
  const c = 0.0050, x0 = -0.088, y0 = -0.052, z0 = -0.206, nx = 33, ny = 17, nz = 56, at = (i, j, k) => i + (nx + 1) * (j + (ny + 1) * k), V = new Float32Array((nx + 1) * (ny + 1) * (nz + 1)), id = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V[at(i, j, k)] = f(x0 + i * c, y0 + j * c, z0 + k * c);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let n = 0, px = 0, py = 0, pz = 0; const v = q => V[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))];
    for (let a = 0; a < 8; a++) for (const m of [1, 2, 4]) { if (a & m) continue; const b = a | m, A = v(a), B = v(b); if ((A < 0) === (B < 0)) continue; const t = A / (A - B); px += (a & 1) + (m === 1 ? t : 0); py += (a >> 1 & 1) + (m === 2 ? t : 0); pz += (a >> 2) + (m === 4 ? t : 0); n++; }
    if (n) { id[i + nx * (j + ny * k)] = pos.length / 3; pos.push(x0 + (i + px / n) * c, y0 + (j + py / n) * c, z0 + (k + pz / n) * c); } }
  const I = (i, j, k) => id[i + nx * (j + ny * k)]; for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const a = V[at(i, j, k)] < 0;
    for (const [m, q] of [[V[at(i + 1, j, k)] < 0, [I(i, j - 1, k - 1), I(i, j, k - 1), I(i, j, k), I(i, j - 1, k)]], [V[at(i, j + 1, k)] < 0, [I(i - 1, j, k - 1), I(i - 1, j, k), I(i, j, k), I(i, j, k - 1)]], [V[at(i, j, k + 1)] < 0, [I(i - 1, j - 1, k), I(i, j - 1, k), I(i, j, k), I(i - 1, j, k)]]]) { if (a === m || q.some(e => e < 0 || e === undefined)) continue; if (a) idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); else idx.push(q[0], q[2], q[1], q[0], q[3], q[2]); } }
  // which bones move a vertex: the nearest, and the nearest of its neighbours along the same finger (or in the palm)
  const nb = i => i === 19 ? palm : i < 3 ? [i - 1, i + 1].filter(q => q >= 0 && q < 3).concat(i ? [] : [19, 3]) : [i - 1, i + 1].filter(q => (q - 3 >> 2) === (i - 3 >> 2) && q >= 3 && q < 19).concat((i - 3) % 4 === 0 ? palm.filter(q => q !== i) : []);
  const n = pos.length / 3, bi = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], D = XH_B.map((b, q) => cone(p, q) + 0.5 * (b[2] + b[3])); let a = 0; D.forEach((d, q) => { if (d / (XH_B[q][2] + XH_B[q][3]) < D[a] / (XH_B[a][2] + XH_B[a][3])) a = q; }); let b = -1; for (const q of nb(a)) if (b < 0 || D[q] < D[b]) b = q;
    const wa = 1 / Math.pow(Math.max(D[a], 0.003), 4), wb = b < 0 ? 0 : 1 / Math.pow(Math.max(D[b], 0.003), 4); bi[i * 4] = a; bi[i * 4 + 1] = Math.max(b, 0); bi[i * 4 + 2] = wa / (wa + wb); bi[i * 4 + 3] = clamp((0.056 - p[2]) / 0.034, 0, 1); }
  return { pos, idx, bi }; }
const XH_VS = 'attribute vec4 aB; uniform mat4 uJ[20]; varying vec3 vN, vP; varying float vA; void main() { mat4 A = uJ[int(aB.x + 0.5)], B = uJ[int(aB.y + 0.5)]; vec4 p = vec4(position, 1.0); vec3 q = (A * p).xyz * aB.z + (B * p).xyz * (1.0 - aB.z); vN = normalize((A * vec4(normal, 0.0)).xyz * aB.z + (B * vec4(normal, 0.0)).xyz * (1.0 - aB.z)); vP = q; vA = aB.w; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); }';
const XH_FS = 'uniform vec3 uC, uK, uS; varying vec3 vN, vP; varying float vA; void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float w = 0.5 + 0.5 * n.y, k = max(dot(n, normalize(vec3(0.35, 0.85, 0.3))), 0.0), r = pow(1.0 - max(dot(n, v), 0.0), 3.0); vec3 c = uC * (uS * (0.42 + 0.5 * w) + uK * (0.5 * k + 0.22 * r)) + uC * vec3(0.10, 0.025, 0.012) * (1.0 - w); gl_FragColor = vec4(c, smoothstep(0.0, 1.0, vA));\n#include <encodings_fragment>\n}';
function xhBuild(rig) {
  if (XH.mesh.right && XH.mesh.right.parent === rig) return; const S = xhSculpt();
  for (const h of ['right', 'left']) { const s = h === 'right' ? 1 : -1, g = new THREE.BufferGeometry(), p = new Float32Array(S.pos), ix = S.idx.slice(); if (s < 0) { for (let i = 0; i < p.length; i += 3) p[i] = -p[i]; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(S.bi), 4)); g.setIndex(ix); g.computeVertexNormals();
    const rest = xhFrames(XH_REST.map(q => new THREE.Vector3(q[0] * s, q[1], q[2])), [], 1).map(m => m.clone().invert()), J = XH_B.map(() => new THREE.Matrix4());
    const m = new THREE.ShaderMaterial({ uniforms: { uJ: { value: J }, uC: { value: new THREE.Color(0.55, 0.33, 0.225) }, uK: { value: new THREE.Color(1, 1, 1) }, uS: { value: new THREE.Color(1, 1, 1) } }, vertexShader: XH_VS, fragmentShader: XH_FS, transparent: true, toneMapped: false });
    const o = new THREE.Mesh(g, m); o.name = 'xrHand-' + h; o.frustumCulled = false; o.renderOrder = 1001; o.visible = false; o.userData.noEnv = true; rig.add(o); XH.mesh[h] = o; XH.rest[h] = rest; } }
// one hand, this frame: false when its joints aren't there (or dots are wanted)
function xhPose(a) { const o = XH.mesh[a.handed]; if (!o) return false; if (xhStyle() !== 'hand' || !a.hand.visible) return false; const J = a.hand.joints; if (!J) return false;
  const P = XH.P || (XH.P = XH_J.map(() => new THREE.Vector3())); for (let i = 0; i < 25; i++) { const j = J[XH_J[i]]; if (!j || !j.visible) return false; P[i].setFromMatrixPosition(j.matrix); }
  const k = clamp(P[0].distanceTo(P[11]) / 0.0971, 0.7, 1.35); xhFrames(P, XH.F, k); const R = XH.rest[a.handed], U = o.material.uniforms; for (let i = 0; i < 20; i++) U.uJ.value[i].multiplyMatrices(XH.F[i], R[i]);
  // the room's own light, roughly: the sky's fill by day, lamplight by night, never so dark that the hands are lost
  const d = sstep(-8, 6, ENV.el), l = ENV.lampF || 0; U.uS.value.setRGB(lerp(0.34, 0.78, d) + 0.05 * l, lerp(0.30, 0.75, d), lerp(0.28, 0.72, d) - 0.03 * l); U.uK.value.setRGB(lerp(0.42, 0.62, d) + 0.05 * l, lerp(0.34, 0.60, d), lerp(0.27, 0.55, d)); o.visible = true; return true; }
