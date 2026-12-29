// ===================== 138 ORIENT EXPRESS: THE DEEP PASS (v112) =====================
// what you sit among: cloths that hang, channelled velvet with lace antimacassars, real end doors with a clock that tells the train's time,
// luggage with straps and hotel labels, silk lamp shades, curtain cords, and steam from the engine drifting past the glass.
const OED = { hands: [], smoke: null, smU: null };
function oeCvs(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function oeDeepTex() {
  { const [cv, g] = oeCvs(256, 192); g.clearRect(0, 0, 256, 192); g.fillStyle = '#efe8d8'; g.fillRect(0, 0, 256, 150); for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(16 + k * 32, 150, 16, 0, TAU); g.fill(); }
    g.fillStyle = '#6b5a48'; for (let k = 0; k < 8; k++) { for (let q = 0; q < 5; q++) { const a = PI * (0.15 + 0.175 * q); g.beginPath(); g.arc(16 + k * 32 + Math.cos(a) * 10, 150 + Math.sin(a) * 10, 1.9, 0, TAU); g.fill(); } g.beginPath(); g.arc(16 + k * 32, 140, 3, 0, TAU); g.fill(); g.beginPath(); g.arc(k * 32, 128, 2, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(150,132,104,0.55)'; g.lineWidth = 2; g.strokeRect(-4, -4, 264, 124); g.save(); g.translate(128, 62); g.fillStyle = '#b0843a'; g.font = 'italic 700 54px Didot,"Bodoni MT",Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OE', 0, 2); g.restore(); TEX.oeLaceT = canvasTex(cv); }
  { const [cv, g] = oeCvs(256, 256), F = 'Georgia,serif'; g.fillStyle = '#f1e9d6'; g.beginPath(); g.arc(128, 128, 126, 0, TAU); g.fill(); g.strokeStyle = '#2a1c12'; g.lineWidth = 2; g.beginPath(); g.arc(128, 128, 112, 0, TAU); g.stroke();
    for (let k = 0; k < 60; k++) { const a = k * TAU / 60, l = k % 5 ? 5 : 11; g.lineWidth = k % 5 ? 1.5 : 4; g.beginPath(); g.moveTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); g.lineTo(128 + Math.sin(a) * (112 - l), 128 - Math.cos(a) * (112 - l)); g.stroke(); }
    g.fillStyle = '#2a1c12'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 24px ' + F; for (let k = 1; k <= 12; k++) { const a = k * TAU / 12; g.fillText(String(k), 128 + Math.sin(a) * 86, 129 - Math.cos(a) * 86); } g.font = 'italic 13px ' + F; g.fillText('Genève', 128, 84); TEX.oeDialT = canvasTex(cv); }
  { const [cv, g] = oeCvs(512, 256), L = [['#c8452c', '#f6e8c8', 'GRAND HÔTEL', 'Brig'], ['#1f4a6e', '#f2e6c4', 'HÔTEL DU LAC', 'Montreux'], ['#d9a53a', '#3a1c10', 'ALBERGO REALE', 'Venezia'], ['#2f5a3c', '#f4ead0', 'PERA HÔTEL', 'Constantinople']];
    L.forEach((q, i) => { const x = (i % 2) * 256, y = Math.floor(i / 2) * 128; g.fillStyle = q[1]; g.fillRect(x, y, 256, 128); g.fillStyle = q[0]; g.fillRect(x + 6, y + 6, 244, 116); g.fillStyle = q[1]; g.beginPath(); g.moveTo(x + 20, y + 84); g.lineTo(x + 70, y + 36); g.lineTo(x + 104, y + 66); g.lineTo(x + 146, y + 26); g.lineTo(x + 236, y + 84); g.closePath(); g.globalAlpha = 0.35; g.fill(); g.globalAlpha = 1;
      g.textAlign = 'center'; g.font = '700 25px Futura,"Century Gothic",Arial,sans-serif'; g.fillText(q[2], x + 128, y + 58); g.font = 'italic 22px Georgia,serif'; g.fillText(q[3], x + 128, y + 106); }); TEX.oeLabT = canvasTex(cv); }
  { const [cv, g] = oeCvs(512, 96); const gr = g.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, '#d8b260'); gr.addColorStop(0.5, '#b98a38'); gr.addColorStop(1, '#8e6424'); g.fillStyle = gr; g.fillRect(0, 0, 512, 96); g.strokeStyle = '#4a2f10'; g.lineWidth = 3; g.strokeRect(8, 8, 496, 80); g.fillStyle = '#3a2208'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 40px Futura,"Century Gothic",Arial,sans-serif'; g.fillText('VOITURE-RESTAURANT', 256, 50); TEX.oePlateT = canvasTex(cv); }
}
function oeDeepMats() {
  oeDeepTex();
  MATS.linen.color = col(0xcfc6b6); MATS.velvet.color = col(0xe6c4c0);
  stdMat('oeLace', { map: TEX.oeLaceT, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.95, color: 0xd2c8b6, tile: 1, cast: false }, { noWet: true });
  stdMat('oeDial', { map: TEX.oeDialT, roughness: 0.4, color: 0xd8d0c0, tile: 1, cast: false }, { noWet: true });
  stdMat('oeLabM', { map: TEX.oeLabT, roughness: 0.8, color: 0xc8c0b0, tile: 1, cast: false }, { noWet: true });
  stdMat('oePlate', { map: TEX.oePlateT, metalness: 0.55, roughness: 0.4, tile: 1, cast: false }, { noWet: true });
  stdMat('oeCord', { color: 0x80602c, roughness: 0.9, tile: 1 }, { noWet: true });
  stdMat('oeHand', { color: 0x1a120c, roughness: 0.5, tile: 1, cast: false }, { noWet: true });
  stdMat('oeHide', { vertexColors: true, roughness: 0.55, tile: 0.6 }, { noWet: true });
  if (TEX.phLeather) { MATS.oeHide.map = TEX.phLeather.map; MATS.oeHide.normalMap = TEX.phLeather.normal; }
  MATS.shadeM.color = col(0xe8b48c); MATS.shadeM.emissive = col(0xff7450); MATS.shadeM.emissiveIntensity = 0.34;
  MATS.decoGlass.color = col(0xe8d4b4); MATS.decoGlass.emissiveIntensity = 0.62;
  if (MATS.lalique) { MATS.lalique.emissiveIntensity = 0.16; MATS.lalique.color = col(0xb8b0a0); }
  if (MATS.brass.normalScale) MATS.brass.normalScale.set(0.22, 0.22); MATS.porcelainO.color = col(0xd8d4cc);
  MATS.mahog.color.setRGB(1.5, 1.75, 1.3); MATS.mahogDark.color.setRGB(0.8, 0.78, 0.56); MATS.oeMenuM.color = col(0x8c8474); MATS.oeGlass.depthWrite = false;   // glass that writes depth hides the steam behind it
  for (const n of ['mahog', 'mahogDark']) { const m = MATS[n]; m.normalMap = null; m.roughnessMap = null; m.roughness = 0.47; }   // polished wood is flat: two reads fewer on the biggest surface in the car
  for (const n of ['velvet', 'curtainV', 'carpet']) if (MATS[n]) { MATS[n].roughnessMap = null; MATS[n].roughness = 0.93; }
  MATS.snowM.color = col(0xaeb8c6);
}
// one tablecloth: a flat top, a soft edge, and a hem that falls in folds, longer and fuller at the corners
function oeCloth(xc, zc, tw, td, top, seed) {
  { const g = planeM(tw - 0.012, td - 0.012); g.rotateX(-PI / 2); SB.add(g, MATS.linen, mtx(xc, top - 0.0008, zc)); }
  const a = tw / 2, b = td / 2, r = 0.02, pts = [], per = [[a, b], [-a, b], [-a, -b], [a, -b]]; let s = 0;
  for (let k = 0; k < 4; k++) { const p = per[k], q = per[(k + 1) % 4], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(L / 0.042), dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L; for (let i = 0; i < n; i++) { const t = i / n * L, e = Math.min(t, L - t), cn = Math.exp(-e * e / 0.004); let nx = -dz, nz = dx; if (nx * (p[0] + q[0]) + nz * (p[1] + q[1]) < 0) { nx = -nx; nz = -nz; }
      const m = e < 0.06 ? 0.5 * (1 - e / 0.06) : 0, sx = Math.sign(t < L / 2 ? p[0] : q[0]), sz = Math.sign(t < L / 2 ? p[1] : q[1]), ox = nx + (sx - nx) * m, oz = nz + (sz - nz) * m; pts.push([p[0] + dx * t, p[1] + dz * t, ox, oz, cn, s + t]); } s += L; }
  const N = pts.length, R = [[-0.015, 0], [-0.004, -0.001], [0.003, -0.008], [0.006, -0.05], [0.013, -0.17], [0.02, -0.3]], P = [], U = [], I = [];
  for (let j = 0; j < R.length; j++) for (let i = 0; i <= N; i++) { const q = pts[i % N], t = clamp(-R[j][1] / 0.3, 0, 1), f = t * (0.012 * Math.sin(q[5] * 41 + seed) + 0.008 * Math.sin(q[5] * 17.3 + seed * 2.1)) + q[4] * t * 0.026, o = R[j][0] + f; P.push(xc + q[0] + q[2] * o, top + R[j][1] - q[4] * t * 0.03, zc + q[1] + q[3] * o); U.push((i === N ? s : q[5]), R[j][1]); }
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i, q = p + 1, u = p + N + 1, v = u + 1; I.push(p, q, u, q, v, u); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  { const n = g.attributes.normal, p = g.attributes.position; let sg = 0; for (let i = 0; i < n.count; i++) sg += n.getX(i) * (p.getX(i) - xc) + n.getZ(i) * (p.getZ(i) - zc); if (sg < 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.setIndex(I); g.computeVertexNormals(); } }
  g.userData.metric = true; SB.add(g, MATS.linen, null); }
// a napkin rolled in a gilt ring, laid across the plate
function oeNapkin(x, y, z, ry) { const g = new THREE.CylinderGeometry(0.0175, 0.0175, 0.17, 14, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const e = Math.abs(p.getY(i)) / 0.085; p.setX(i, p.getX(i) * (1 + 0.35 * e)); p.setZ(i, p.getZ(i) * (1 - 0.1 * e)); } g.computeVertexNormals(); g.rotateX(PI / 2);
  SB.add(g, MATS.linen, mtx(x, y + 0.018, z, 0, ry, 0)); const t = new THREE.TorusGeometry(0.0195, 0.003, 6, 18); SB.add(t, MATS.goldRim, mtx(x, y + 0.018, z, 0, ry, 0)); }
// channelled velvet for a banquette's back, its lace antimacassar over the top
function oeChannel(xf, f, yc, zc, h, w) { const n = Math.round(w / 0.115), g = new THREE.PlaneGeometry(w, h, n * 4, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + 0.5, v = Math.abs(p.getY(i)) / (h / 2), e = v > 0.9 ? 0 : 1, s = Math.abs(Math.sin(u * n * PI)); p.setZ(i, 0.022 * Math.pow(s, 0.55) * (0.35 + 0.65 * e)); }
  g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h); g.userData.metric = true; SB.add(g, MATS.velvet, mtx(xf, yc, zc, 0, f > 0 ? PI / 2 : -PI / 2, 0)); }
function oeLaceOn(xf, f, ytop, zc) { const w = 0.4, h = 0.27, g = new THREE.PlaneGeometry(w, h, 1, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = 0.5 - p.getY(i) / h; p.setZ(i, v < 0.05 ? -0.012 : 0.004 * Math.sin(v * 5)); } g.computeVertexNormals(); SB.add(g, MATS.oeLace, mtx(xf + f * 0.026, ytop - h / 2, zc, 0, f > 0 ? PI / 2 : -PI / 2, 0)); }
// the ends of the car: a panelled door with an etched light, a brass plate, and the clock over it
function oeEndDoor(e) { const M = MATS.mahog, D = MATS.mahogDark, Br = MATS.brass, xf = e * 9.6, ry = e > 0 ? -PI / 2 : PI / 2, X = d => xf - e * d;
  const fr = (y, z, w, h, t) => { for (const s of [-1, 1]) { oeBox(0.012, t, w + t, Br, X(0.008), y + s * h / 2, z); oeBox(0.012, h + t, t, Br, X(0.008), y, z + s * w / 2); } };
  for (const s of [-1, 1]) { oeBox(0.05, 2.12, 0.07, D, X(0.02), 1.06, s * 0.455); } oeBox(0.05, 0.07, 0.98, D, X(0.02), 2.13, 0);
  SB.add(planeUV(0.5, 0.86, [0.1, 0, 0.9, 1]), MATS.lalique, mtx(X(0.006), 1.42, 0, 0, ry, 0)); fr(1.42, 0, 0.5, 0.86, 0.016); for (const y of [1.22, 1.62]) oeBox(0.008, 0.008, 0.5, Br, X(0.009), y, 0);
  if (MATS.marq) SB.add(planeUV(0.5, 0.46, [0, 0, 0.5 / (1.31 * 0.46), 1]), MATS.marq, mtx(X(0.006), 0.6, 0, 0, ry, 0)); fr(0.6, 0, 0.5, 0.46, 0.012); oeBox(0.006, 0.16, 0.7, Br, X(0.006), 0.2, 0);
  oeBox(0.012, 0.24, 0.05, Br, X(0.008), 1.05, 0.345); addRod(SB, Br, [X(0.01), 1.08, 0.345], [X(0.055), 1.08, 0.345], 0.008, 8); addRod(SB, Br, [X(0.055), 1.08, 0.35], [X(0.055), 1.075, 0.235], 0.009, 8);
  SB.add(planeUV(0.42, 0.08, [0, 0, 1, 1]), MATS.oePlate, mtx(X(0.05), 2.02, 0, 0, ry, 0)); oeBox(0.04, 0.09, 0.43, D, X(0.028), 2.02, 0);
  // a pair of wall lights by the door, on the same switch as the ones along the car
  for (const s of [-1, 1]) { const z = s * 0.545, y = 1.98; oeBox(0.02, 0.16, 0.06, Br, X(0.01), y - 0.05, z); addRod(SB, Br, [X(0.02), y - 0.05, z], [X(0.09), y - 0.01, z], 0.007, 6); SB.add(latheG([[0, 0], [0.022, 0], [0.045, 0.075], [0.049, 0.1], [0, 0.1]], 12), MATS.decoGlass, mtx(X(0.1), y - 0.01, z)); halo(X(0.1), y + 0.06, z, 0.26, [1, 0.72, 0.4], 3); PL['oeS' + (OE.nS = (OE.nS || 0) + 1)] = [X(0.18), y + 0.08, z]; }
  // panels of marquetry either side, over the sideboards
  for (const s of [-1, 1]) { if (MATS.marq) SB.add(planeUV(0.56, 0.86, [0.02, 0, 0.02 + 0.56 / (1.31 * 0.86), 1]), MATS.marq, mtx(X(0.006), 1.5, s * 0.97, 0, ry, 0)); fr(1.5, s * 0.97, 0.56, 0.86, 0.012); }
  // the clock in the lunette
  { const yc = 2.42, r = 0.135; { const b = new THREE.CylinderGeometry(r + 0.02, r + 0.03, 0.03, 32); b.rotateZ(PI / 2); SB.add(b, D, mtx(X(0.012), yc, 0)); } SB.add(new THREE.TorusGeometry(r + 0.004, 0.009, 8, 36), Br, mtx(X(0.03), yc, 0, 0, PI / 2, 0)); SB.add(new THREE.CircleGeometry(r, 32), MATS.oeDial, mtx(X(0.029), yc, 0, 0, ry, 0));
    OED.hands.push([X(0.034), yc, ry]); }
  for (const s of [-1, 1]) { const x = e * 9.0, z = s * 1.13, y = 0.97, B = [['w_champagne', -0.36, 0.06], ['w_bordeaux', -0.2, 0.1], ['w_alsace', -0.06, 0.07]];
    for (const [id, dx, dz] of B) if (!(photoHas(id) && photoPut(id, x + dx, y, z + s * dz, dx * 9, 1))) SB.add(latheG([[0, 0], [0.037, 0], [0.038, 0.18], [0.015, 0.23], [0.014, 0.3], [0, 0.3]], 14), MATS.plainVC, mtx(x + dx, y, z + s * dz), { color: col(0x1c2a1c) });
    { const T = [[0, 0], [0.15, 0], [0.165, 0.012], [0.16, 0.013], [0.147, 0.005], [0, 0.004]]; SB.add(latheG(T, 28), MATS.silver, mtx(x + 0.27, y, z, 0, 0, 0)); } for (let q = 0; q < 3; q++) { const a = q * 2.1 + s; SB.add(latheG([[0, 0], [0.03, 0], [0.03, 0.004], [0.004, 0.01], [0.004, 0.085], [0.02, 0.095], [0.034, 0.12], [0.034, 0.16], [0.031, 0.16], [0.031, 0.12], [0.017, 0.098], [0, 0.095]], 14), MATS.crystal, mtx(x + 0.27 + Math.cos(a) * 0.075, y + 0.005, z + Math.sin(a) * 0.075)); }
    for (let q = 0; q < 6; q++) SB.add(latheG([[0, 0], [0.07, 0], [0.105, 0.012], [0.106, 0.015], [0.07, 0.004], [0, 0.004]], 20), MATS.porcelainO, mtx(x + 0.02, y + q * 0.006, z - s * 0.12)); } }
// a case in the rack: hide with rolled edges, two straps, brass, and a label from somewhere warm
function oeCase(cx, s, L, H, tint, lab) { const D = 0.29, y = 2.05 + H / 2, z = s * 1.115, V = (g, c) => { vcolor(g, () => lin(c)); return g; }, dk = 0x3a2416;
  SB.add(V(roundBoxG(L, H, D, 0.022, 2), tint), MATS.oeHide, mtx(cx, y, z)); for (const q of [-1, 1]) SB.add(V(roundBoxG(0.032, H + 0.008, D + 0.008, 0.01, 1), dk), MATS.oeHide, mtx(cx + q * L * 0.3, y, z));
  SB.add(V(roundBoxG(L + 0.004, 0.012, D + 0.004, 0.005, 1), dk), MATS.oeHide, mtx(cx, y + H * 0.2, z)); const zi = z - s * (D / 2 + 0.004);
  { const h = new THREE.TorusGeometry(0.05, 0.008, 5, 8, PI); SB.add(V(h, dk), MATS.oeHide, mtx(cx, y + H * 0.06, zi - s * 0.004, s > 0 ? -0.5 : 0.5, 0, PI)); } for (const q of [-1, 1]) { oeBox(0.022, 0.03, 0.008, MATS.brass, cx + q * L * 0.3, y + H * 0.05, zi - s * 0.005); oeBox(0.026, 0.02, 0.008, MATS.brass, cx + q * L * 0.17, y + H * 0.2, zi); }
  if (lab !== undefined) { const u = (lab % 2) * 0.5, v = lab < 2 ? 0.5 : 0; SB.add(planeUV(0.13, 0.065, [u + 0.004, v + 0.008, u + 0.496, v + 0.492]), MATS.oeLabM, mtx(cx + L * 0.4 * (lab % 2 ? 1 : -1) * 0.12, y - H * 0.24, zi + s * 0.0015, 0, s > 0 ? PI : 0, 0.08 * (lab % 2 ? 1 : -1))); } }
function oeHatBox(cx, s, tint) { const z = s * 1.12, V = (g, c) => { vcolor(g, () => lin(c)); return g; }; SB.add(V(cylG(0.14, 0.14, 0.12, 28), tint), MATS.oeHide, mtx(cx, 2.11, z)); SB.add(V(cylG(0.146, 0.146, 0.04, 28), tint), MATS.oeHide, mtx(cx, 2.18, z)); SB.add(V(new THREE.TorusGeometry(0.1405, 0.006, 4, 20), 0x3a2416), MATS.oeHide, mtx(cx, 2.1, z, PI / 2, 0, 0)); }
function oeRack(xc, s, i) { const h = q => hashI(Math.round(xc * 10), s, q), T = [0x7a4a28, 0x5a3018, 0x8a6a40, 0x3c4a44, 0x6a2a20, 0x9a7a50], a = h(7) % 5; if (a === 4) return; const t = T[h(8) % 6];
  if (a === 0) { oeCase(xc - 0.4, s, 0.62, 0.17, t, h(9) % 4); oeHatBox(xc + 0.35, s, T[(h(10) + 2) % 6]); } else if (a === 1) { oeCase(xc + 0.2, s, 0.7, 0.16, t, h(9) % 4); } else if (a === 2) { oeCase(xc - 0.35, s, 0.52, 0.15, t, h(9) % 4); oeCase(xc + 0.42, s, 0.6, 0.17, T[(h(8) + 3) % 6]); } else { oeHatBox(xc - 0.5, s, t); oeCase(xc + 0.3, s, 0.56, 0.17, T[(h(8) + 1) % 6], h(9) % 4); } }
// a curtain's tie: a doubled gold cord round the gathered cloth and one tassel
function oeTie(x, s) { const M = MATS.oeCord; for (const dy of [0, 0.009]) { const t = new THREE.TorusGeometry(1, 0.08, 4, 16); t.scale(0.05, 0.026, 0.05); SB.add(t, M, mtx(x, 1.22 + dy, s * 1.345, PI / 2 - 0.12, 0, 0)); }
  const X = x + 0.03, Z = s * 1.318; addRod(SB, M, [X, 1.217, Z], [X + 0.003, 1.165, Z], 0.0025, 6); { const g = latheG([[0, 0], [0.0125, 0.0], [0.0118, 0.03], [0.009, 0.05], [0.006, 0.054], [0.0085, 0.06], [0.0085, 0.068], [0.004, 0.075], [0, 0.076]], 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.052) { const k = Math.floor(i / 9) % 2 ? 1 : 0.84; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); SB.add(g, M, mtx(X + 0.003, 1.092, Z)); } }
// silk shade with fine pleats, a gilt gallery and a bead fringe
function oeShade(x, y, z) { const n = 40, g = new THREE.CylinderGeometry(0.052, 0.1, 0.13, n * 2, 1, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = i % (n * 2 + 1), r = 1 + (k % 2 ? 0.022 : -0.022); p.setX(i, p.getX(i) * r); p.setZ(i, p.getZ(i) * r); } g.computeVertexNormals(); SB.add(g, MATS.shadeM, mtx(x, y, z)); for (const [r, dy] of [[0.1, -0.065], [0.053, 0.065]]) SB.add(new THREE.TorusGeometry(r, 0.0035, 4, 20), MATS.oeCord, mtx(x, y + dy, z, PI / 2, 0, 0)); }
// after the merge: clock hands, and the engine's steam
function oeDeepWorld() {
  OED.h = OED.hands.map(q => { const G = new THREE.Group(); G.position.set(q[0], q[1], 0); G.rotation.y = q[2]; const hd = (l, w) => { const g = new THREE.BoxGeometry(w, l, 0.002); g.translate(0, l * 0.42, 0); const m = new THREE.Mesh(g, MATS.oeHand); G.add(m); return m; }; const a = hd(0.075, 0.009), b = hd(0.108, 0.005); b.position.z = 0.003; scene.add(G); return [a, b]; });
  const N = 20, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1), S = new Float32Array(N * 4); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); for (let i = 0; i < N; i++) { S[i * 4] = i / N; S[i * 4 + 1] = Math.random(); S[i * 4 + 2] = Math.random(); S[i * 4 + 3] = Math.random(); } g.setAttribute('aS', new THREE.InstancedBufferAttribute(S, 4)); g.instanceCount = N;
  OED.smU = { uD: { value: 0 }, uK: { value: 0 }, uC: { value: new THREE.Color(1, 1, 1) }, uC2: { value: new THREE.Color(1, 1, 1) }, tN: SHU.tCloudN };
  for (const k of ['uGrOn', 'uGrLift', 'uGrGain', 'uGrGam', 'uGrSat', 'uGrCon', 'uGrTame', 'uGrSoft', 'uGradeN']) if (SHU[k]) OED.smU[k] = SHU[k];
  // a puff is born at the chimney 150 m ahead and falls back past the window, rising a little, spreading, thinning
  const m = new THREE.ShaderMaterial({ uniforms: OED.smU, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec4 aS; uniform float uD; varying vec2 vU; varying float vA; varying vec4 vS; varying float vH; void main(){ float t = fract(aS.x + uD / 210.0); vec3 c = vec3(150.0 - 210.0 * t, 2.6 + 3.4 * t + 1.6 * aS.y, -3.2 - 9.0 * t - 4.0 * aS.z * t); float s = 2.2 + 8.5 * t + 1.5 * aS.w; vec4 w = modelMatrix * vec4(c, 1.0); vec3 f = normalize(cameraPosition - w.xyz); vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), f)), u = cross(f, r); w.xyz += (r * position.x * 1.7 + u * position.y) * s; vU = uv; vS = aS; vA = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.6, 1.0, t)) * smoothstep(3.0, 9.0, distance(cameraPosition, w.xyz)); vH = position.y; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform sampler2D tN; uniform float uK, uD; uniform vec3 uC, uC2; varying vec2 vU; varying float vA; varying vec4 vS; varying float vH; void main(){ vec2 p = vU * 2.0 - 1.0; float n = texture2D(tN, vU * 0.16 + vS.yz * 3.0 + vec2(uD * 0.0004, 0.0)).r, d = 1.0 - dot(p, p); float a = smoothstep(0.0, 0.9, d + (n - 0.42) * 1.5) * smoothstep(0.0, 0.25, d) * vA * uK; vec3 c = mix(uC2, uC, clamp(0.5 + vH * 0.8 + (n - 0.5) * 1.2, 0.0, 1.0)); gl_FragColor = vec4(c, 1.0);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n gl_FragColor = vec4(gl_FragColor.rgb * a, a); }' });
  const M = new THREE.Mesh(g, m); M.name = 'oesteam'; M.frustumCulled = false; M.renderOrder = -1; M.userData.noEnv = true; OE.root.add(M); OED.smoke = M; }
// after dark the eye opens up to the lamplight
function oeEnvPost() { renderer.toneMappingExposure *= 1 + 0.55 * (1 - (OE.dayK === undefined ? 1 : OE.dayK)); }
function oeDeepUpdate(dt) {
  { const n = 1 - OE.dayK, K = { ceil: 0.8 + 1.9 * n, table: 0.7 - 0.15 * n, sconce: 0.95 + 0.85 * n }; for (const p of PLIGHTS) if (K[p.k]) p.mult = K[p.k]; }   // after dark the lamps carry the car
  if (OED.h) { const h = ENV.hour, a = -(h % 12) / 12 * TAU, b = -(h % 1) * TAU; for (const q of OED.h) { q[0].rotation.z = a; q[1].rotation.z = b; } }
  if (OED.smU) { const U = OED.smU, t = OE.t; U.uD.value = (U.uD.value + (OE.V * 0.82 + 1.5) * dt) % 21000; const w = SCENV.QA ? (OED.qa === undefined ? 0.75 : OED.qa) : sstep(-0.1, 0.5, Math.sin(t * 0.052 + 0.6) + 0.35 * Math.sin(t * 0.19)); U.uK.value = 1.15 * w * (1 - OE.tunK) * (1 - 0.7 * (ENV.snow || 0)); const dk = OE.dayK, gl = OE.glow.value; U.uC.value.setRGB(0.03 + 0.85 * dk, 0.035 + (0.83 - 0.22 * gl) * dk, 0.05 + (0.84 - 0.38 * gl) * dk); U.uC2.value.setRGB(0.02 + 0.4 * dk, 0.024 + 0.43 * dk, 0.036 + 0.52 * dk); }
  if (MATS.oeGlass) { const dark = Math.max(sstep(-4, -10, ENV.el || 0), OE.tunK); MATS.oeGlass.opacity = 0.04 + 0.12 * dark; MATS.oeGlass.color.setRGB(0.32 * (1 - dark) + 0.01, 0.39 * (1 - dark) + 0.015, 0.43 * (1 - dark) + 0.02); }
}

// v112: the ranges and the near trees are cut into pieces with their own bounds, so what lies behind you is skipped (they were drawn whole, all round)
function oeCullWorld() {
  for (const m of OE.mtn.slice()) { const g = m.geometry; if (!m.isMesh || !g.index) continue; g.computeBoundingBox(); const b = g.boundingBox, K = 12, p = g.attributes.position, ix = g.index.array, L = Array.from({ length: K }, () => []), w = (b.max.x - b.min.x) / K;
    for (let i = 0; i < ix.length; i += 3) { const x = (p.getX(ix[i]) + p.getX(ix[i + 1]) + p.getX(ix[i + 2])) / 3; L[clamp(Math.floor((x - b.min.x) / w), 0, K - 1)].push(ix[i], ix[i + 1], ix[i + 2]); }
    for (const l of L) { if (!l.length) continue; const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(l); const bb = new THREE.Box3(), v = new THREE.Vector3(); for (const i of l) bb.expandByPoint(v.fromBufferAttribute(p, i)); q.boundingBox = bb; q.boundingSphere = bb.getBoundingSphere(new THREE.Sphere()); const c = new THREE.Mesh(q, m.material); c.renderOrder = m.renderOrder; c.castShadow = false; c.receiveShadow = m.receiveShadow; Object.assign(c.userData, m.userData); m.add(c); }
    m.geometry = new THREE.BufferGeometry(); m.geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, -900, 0, 0, -900, 0, 0, -900, 0], 3)); m.geometry.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); }
  if (!OEP.on) for (const g of OE.tree) g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 8, 0), 86); if (!OEP.on) for (const T of OE.near) for (const im of T.ims) im.frustumCulled = true; }
