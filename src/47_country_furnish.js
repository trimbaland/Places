// ===================== 47 COUNTRY HOUSE: FURNITURE, THE TEA TABLE, CLOCKS, PICTURES AND CHRISTMAS =====================
const DR_PHR = [[25, 12, 195, 170], [221, 12, 388, 170], [25, 189, 195, 387], [221, 189, 388, 387]].map(([x0, y0, x1, y1]) => [x0 / 410, 1 - y1 / 411, x1 / 410, 1 - y0 / 411]);
const DR_LEG = KIT_LEG;
function drChair(x, z, ry, U, wings, blanket) { const un = photoPut('armchair', x, 0, z, ry, 1.0, wings ? { color: '#8f8c55' } : { color: '#a5463c' }) ? modelHide() : null, P = kitChair(SB, x, z, ry, { uph: U, wood: MATS.drMahog, cushion: MATS.drNeedle, wings }); if (un) un(); if (blanket && !un) drBlanket(P); }
// the folded tartan blanket over the chair's left arm
function drBlanket(P) {
  const path = [[0.31, 0.42], [0.305, 0.58], [0.32, 0.7], [0.36, 0.765], [0.42, 0.775], [0.475, 0.74], [0.5, 0.66], [0.505, 0.5], [0.51, 0.3], [0.515, 0.16]], L = [0];
  for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const T = L[L.length - 1], g = new THREE.PlaneGeometry(0.46, 1, 8, 30), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i) + 0.5, d = v * T; let k = 1; while (k < L.length - 1 && L[k] < d) k++; const t = (d - L[k - 1]) / (L[k] - L[k - 1]), a = path[k - 1], b = path[k];
    const nx = -(b[1] - a[1]), ny = b[0] - a[0], nl = Math.hypot(nx, ny) || 1, off = 0.012 + 0.01 * Math.sin(u * 30 + v * 7) * sstep(0.6, 1, v);
    p.setXYZ(i, lerp(a[0], b[0], t) - nx / nl * off, lerp(a[1], b[1], t) - ny / nl * off, u + 0.06 + 0.015 * Math.sin(v * 9)); uv.setXY(i, (u + 0.23) / 0.42, d / 0.42); }
  g.computeVertexNormals(); P(g, MATS.drTartan, 0, 0, 0);
  { const f = new THREE.PlaneGeometry(0.46, 0.06), fu = f.attributes.uv; for (let i = 0; i < fu.count; i++) fu.setX(i, fu.getX(i) * 7); P(f, MATS.drFringe, 0.528, 0.13, 0.06, 0, PI / 2, 0); }
}
// a camel-backed sofa in gold brocade with a carved mahogany frame
function drSofa(x, z, ry) {
  const un = photoPut('canape', 0, 0, 0, 0, 1, { color: '#d8b36a' }, { m: mtx(x, 0, z, 0, ry, 0, 1.27, 1.2, 1.24) }) ? modelHide([MATS.drBrocade.name, MATS.drMahog.name]) : null;
  const P = drP(SB, x, 0, z, ry), U = MATS.drBrocade, M = MATS.drMahog, L = 2.0;
  for (const lx of [-0.92, 0, 0.92]) for (const lz of [0.34, -0.34]) P(latheG(DR_LEG(0.15), 10), M, lx, 0, lz);
  P(boxG(L + 0.05, 0.07, 0.05), M, 0, 0.19, 0.43);
  P(roundBoxG(L, 0.24, 0.86, 0.04, 2), U, 0, 0.32, 0);
  for (const s of [-1, 1]) P(roundBoxG(0.86, 0.15, 0.64, 0.065, 2), U, s * 0.44, 0.51, 0.08);
  P(roundBoxG(1.84, 0.52, 0.2, 0.08, 2), U, 0, 0.72, -0.34, -0.08); P(roundBoxG(0.95, 0.22, 0.2, 0.09, 2), U, 0, 0.98, -0.37, -0.08);
  { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.95, 0.9, -0.44), new THREE.Vector3(-0.45, 0.99, -0.47), new THREE.Vector3(0, 1.12, -0.48), new THREE.Vector3(0.45, 0.99, -0.47), new THREE.Vector3(0.95, 0.9, -0.44)]); P(new THREE.TubeGeometry(c, 30, 0.022, 6, false), M, 0, 0, 0); }
  for (const s of [-1, 1]) { P(roundBoxG(0.16, 0.3, 0.84, 0.05, 2), U, s * 0.93, 0.58, 0.01); P(cylG(0.09, 0.09, 0.86, 16), U, s * 0.95, 0.72, 0.02, PI / 2, 0, 0); P(ellG(0.092, 0.092, 0.035, 14, 8), U, s * 0.95, 0.72, 0.45); P(boxG(0.05, 0.36, 0.05), M, s * 0.96, 0.52, 0.45); }
  P(roundBoxG(0.44, 0.42, 0.14, 0.12, 3), MATS.drNeedle, -0.62, 0.77, -0.17, -0.25, 0.15, 0.08); P(roundBoxG(0.44, 0.42, 0.14, 0.12, 3), MATS.drNeedle, 0.62, 0.77, -0.17, -0.25, -0.15, -0.06);
  P(roundBoxG(0.4, 0.38, 0.13, 0.11, 3), MATS.drVelB, 0.2, 0.75, -0.2, -0.28, 0.05, 0.02);
  aoBlob(x, z, 1.1, 0.5, 0.6, ry); colRect(x, z, L / 2 + 0.05, 0.46, ry, 'sofa'); if (un) un();
}
const drRoundTable = (B, x, z, R, Y) => photoFor(() => photoPut('tilttop', 0, 0, 0, 0, 1, null, { m: mtx(x, 0, z, 0, 0.5, 0, R / 0.7, Y / 1.005, R / 0.7) }), () => kitRoundTable(B, x, z, R, Y, MATS.drMahog));
const drLamp = (B, x, y, z, key, grp, sc) => kitLamp(B, x, y, z, key, grp, sc, { base: MATS.drBrass, shade: MATS.drShade, trim: MATS.drGold, bulb: MATS.drBulb });
function drPhotoFrame(B, x, y, z, ry, w, h, k) { const P = drP(B, x, y, z, ry);
  P(boxG(w + 0.03, h + 0.03, 0.012), MATS.drSilver, 0, h / 2 + 0.015, 0, -0.18); P(planeUV(w, h, DR_PHR[k]), MATS.drPhotos, 0.0, h / 2 + 0.015 + 0.0, 0.0075, -0.18); addBox(B, MATS.drSilver, 0.01, h * 0.8, 0.01, x, y + h * 0.38, z); }
function drBust(B, x, y, z, ry, s) { if (s > 1 ? photoPut('bust', x, y, z, ry, 0.86) : photoPut('horse', x, y, z, ry + 0.5, 1.25)) return; const P = drP(B, x, y, z, ry);
  P(boxG(0.12 * s, 0.1 * s, 0.12 * s), MATS.drMarble, 0, 0.05 * s, 0); P(latheG([[0, 0], [0.04, 0], [0.03, 0.03], [0, 0.04]].map(q => [q[0] * s, q[1] * s]), 12), MATS.drBronze, 0, 0.1 * s, 0);
  P(ellG(0.11 * s, 0.07 * s, 0.06 * s, 14, 8), MATS.drBronze, 0, 0.18 * s, 0); P(cylG(0.025 * s, 0.03 * s, 0.07 * s, 10), MATS.drBronze, 0, 0.26 * s, 0); P(ellG(0.045 * s, 0.06 * s, 0.05 * s, 14, 10), MATS.drBronze, 0, 0.33 * s, 0.005 * s); }
function drFlowers(B, x, y, z, mat, s, extra) { B.add(drLathe([[0, 0], [0.05, 0], [0.06, 0.02], [0.045, 0.12], [0.05, 0.2], [0.065, 0.24], [0.06, 0.245], [0.042, 0.2], [0.04, 0.12], [0, 0.03]], 18), MATS.drCrystal, mtx(x, y, z));
  // v67: a real bouquet (Ollie: flowers in vases in 3-D; they were three crossed photo cards): white roses, peonies and hydrangea, or at Christmas
  // red roses with white hydrangea
  kitBouquet(B, x, y + 0.245, z, { R: 0.3 * s, h: 0.03 * s, n: 15, s: 0.085 * s, th: 1.35, lv: 14, mix: extra ? [['rose', 'red', 4], ['peony', 'ivory', 2]] : [['rose', 'white', 4], ['peony', 'ivory', 2], ['hyd', 'white', 1]] }); void mat; }
// ---------- the fireside group ----------
function drFurniture() {
  const B = SB, fx = DR.fx;
  const aim = (x, z) => Math.atan2(fx - x, -3.0 - z);
  drChair(DR.chair[0], DR.chair[1], aim(DR.chair[0], DR.chair[1]), MATS.drVelO, true, true);
  drChair(DR.chair2[0], DR.chair2[1], aim(DR.chair2[0], DR.chair2[1]), MATS.drVelB, false, false);
  drSofa(3.4, -1.3, -PI / 2);
  drRoundTable(B, DR.table[0], DR.table[1], 0.41, 0.632); drTeaSet();
  // the little table at the end of the sofa
  drRoundTable(B, 3.42, 0.32, 0.25, 0.6); drLamp(B, 3.48, 0.6, 0.38, 'drLampS', 1, 0.95); drPhotoFrame(B, 3.3, 0.6, 0.2, -2.2, 0.1, 0.13, 2);
  drMantel(); drLongcase(); drDesk(); drBookcase(); drCommode(); drGramophone(); drConsole(); drMirror(); drPictures(); drMorePictures(); drPiano(); drDog();
  // the corner pedestal (put away at Christmas, when the tree stands there)
  { const [tx, tz] = DR.tree; CB.add(latheG([[0, 0], [0.2, 0], [0.2, 0.06], [0.15, 0.1], [0.11, 0.14], [0.1, 0.9], [0.13, 0.94], [0.17, 0.98], [0.17, 1.03], [0, 1.03]], 20), MATS.drMarble, mtx(tx, 0, tz));
    CB.add(drLathe([[0, 0], [0.07, 0], [0.1, 0.04], [0.15, 0.16], [0.16, 0.26], [0.11, 0.38], [0.07, 0.42], [0.075, 0.45], [0, 0.45]], 22, 2, 1), MATS.drBlueW, mtx(tx, 1.03, tz)); CB.add(drLathe([[0, 0.45], [0.085, 0.45], [0.07, 0.5], [0.02, 0.52], [0.03, 0.55], [0, 0.56]], 18, 2, 1), MATS.drBlueW, mtx(tx, 1.03, tz)); }
  colCirc(DR.tree[0], DR.tree[1], 0.62, 'corner');
}
function drTeaSet() {
  const [tx, tz] = DR.table, Y = DR.top, S = MATS.drSilver, china = photoHas('teapot');
  if (china) { photoPut('teapot', tx + 0.17, Y, tz - 0.13, -2.2); photoPut('sugar', tx + 0.02, Y, tz - 0.05, 0.9); photoCup(SB, tx - 0.25, Y, tz + 0.06, 2.4, MATS.drTea); photoPut('teaplate', tx - 0.13, Y, tz + 0.25, 0); DR.steamAt = [tx - 0.25, Y + 0.06, tz + 0.06]; }
  // silver tray and teapot
  if (!china) { const px = tx + 0.16, pz = tz - 0.15; SB.add(latheG([[0, 0], [0.15, 0], [0.155, 0.014], [0.146, 0.016], [0, 0.008]], 36), S, mtx(px, Y, pz, 0, 0.4, 0, 1, 1, 0.75));
    SB.add(latheG([[0, 0], [0.04, 0], [0.05, 0.01], [0.075, 0.05], [0.078, 0.075], [0.065, 0.11], [0.04, 0.125], [0.042, 0.13], [0, 0.13]], 24), S, mtx(px, Y + 0.014, pz));
    SB.add(latheG([[0, 0.13], [0.04, 0.13], [0.03, 0.15], [0.012, 0.155], [0.016, 0.172], [0, 0.18]], 16), S, mtx(px, Y + 0.014, pz));
    const yaw = -2.5; { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.06, 0.05, 0), new THREE.Vector3(0.13, 0.06, 0), new THREE.Vector3(0.15, 0.13, 0)); SB.add(new THREE.TubeGeometry(c, 12, 0.011, 8, false), S, mtx(px, Y + 0.014, pz, 0, yaw, 0)); }
    { const g = new THREE.TorusGeometry(0.045, 0.008, 6, 16, PI * 1.3); g.rotateZ(PI * 0.35); g.translate(-0.07, 0.075, 0); SB.add(g, S, mtx(px, Y + 0.014, pz, 0, yaw, 0)); }
    SB.add(latheG([[0, 0], [0.028, 0], [0.032, 0.05], [0.026, 0.065], [0.03, 0.07], [0, 0.07]], 16), S, mtx(px + 0.09, Y + 0.014, pz + 0.07)); SB.add(latheG([[0, 0], [0.022, 0], [0.03, 0.04], [0.034, 0.05], [0, 0.05]], 16), S, mtx(px - 0.06, Y + 0.014, pz + 0.08)); }
  // cup and saucer, with tea in it
  if (!china) { const cx = tx - 0.25, cz = tz + 0.06; SB.add(drLathe([[0, 0], [0.03, 0], [0.032, 0.004], [0.068, 0.012], [0.072, 0.016], [0.066, 0.013], [0.03, 0.008], [0, 0.008]], 32, 4, 2), MATS.drChina, mtx(cx, Y, cz));
    SB.add(drLathe([[0, 0.008], [0.022, 0.008], [0.024, 0.012], [0.036, 0.02], [0.046, 0.045], [0.05, 0.062], [0.047, 0.062], [0.043, 0.046], [0.033, 0.024], [0, 0.016]], 32, 3, 1), MATS.drChina, mtx(cx, Y, cz));
    for (const [r, y] of [[0.0495, 0.062], [0.071, 0.016]]) SB.add(new THREE.TorusGeometry(r, 0.0016, 4, 36), MATS.drGold, mtx(cx, Y + y, cz, PI / 2, 0, 0));
    { const g = new THREE.CircleGeometry(0.045, 24); g.rotateX(-PI / 2); SB.add(g, MATS.drTea, mtx(cx, Y + 0.053, cz)); }
    { const g = new THREE.TorusGeometry(0.016, 0.0045, 6, 12, PI * 1.4); g.rotateZ(-PI * 0.7); g.translate(0.058, 0.036, 0); SB.add(g, MATS.drChina, mtx(cx, Y, cz, 0, 2.4, 0)); }
    SB.add(cylG(0.003, 0.003, 0.11, 6), S, mtx(cx + 0.045, Y + 0.018, cz + 0.03, PI / 2 - 0.05, 0.6, 0)); DR.steamAt = [cx, Y + 0.06, cz]; }
  // shortbread on a plate
  { const sx = tx - 0.13, sz = tz + 0.25; if (!china) SB.add(drLathe([[0, 0], [0.05, 0], [0.085, 0.012], [0.09, 0.016], [0.08, 0.013], [0.05, 0.006], [0, 0.006]], 32, 4, 2), MATS.drChina, mtx(sx, Y, sz));
    for (let k = 0; k < 4; k++) SB.add(new THREE.BoxGeometry(0.078, 0.016, 0.026), MATS.drShortb, mtx(sx - 0.02 + (k % 2) * 0.03, Y + 0.016 + Math.floor(k / 2) * 0.016, sz - 0.02 + k * 0.016, 0, 0.3 + k * 0.5, 0)); }
  // an open novel lying on the folded paper
  { const bx = tx + 0.12, bz = tz + 0.17, ry = 0.35; SB.add(boxG(0.3, 0.008, 0.22), MATS.drNews, mtx(bx + 0.05, Y + 0.004, bz - 0.04, 0, ry - 0.5, 0));
    { const g = planeUV(0.28, 0.2, [0, 0, 1, 1]); g.rotateX(-PI / 2); SB.add(g, MATS.drNews, mtx(bx + 0.05, Y + 0.0085, bz - 0.04, 0, ry - 0.5, 0)); }
    SB.add(boxG(0.33, 0.006, 0.23), MATS.drLeather, mtx(bx, Y + 0.011, bz, 0, ry, 0));
    const g = new THREE.PlaneGeometry(0.31, 0.21, 24, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), t = Math.abs(x) / 0.155; p.setZ(i, 0.004 + 0.014 * Math.sin(PI * Math.min(1, t * 1.1)) * (1 - t * 0.35)); } g.computeVertexNormals(); g.rotateX(-PI / 2);
    SB.add(g, MATS.drBookP, mtx(bx, Y + 0.014, bz, 0, ry, 0)); for (const s of [-1, 1]) SB.add(boxG(0.14, 0.012, 0.2), MATS.drIvory, mtx(bx + s * 0.075 * Math.cos(ry), Y + 0.018, bz - s * 0.075 * Math.sin(ry), 0, ry, 0)); }
  if (photoPut('tiffany', tx - 0.12, Y, tz - 0.25, 0.4, 0.84, { grp: 1 })) { const lx = tx - 0.12, lz = tz - 0.25; PL.drLampT = [lx, Y + 0.36, lz]; halo(lx, Y + 0.4, lz, 0.42, [1, 0.72, 0.42], 1); pool(lx, lz, 1.5, 0.5, 1); hitBox('Lamp', lx, Y + 0.4, lz, 0.38, 0.4, 0.38, 'lanterns'); }
  else drLamp(SB, tx - 0.1, Y, tz - 0.27, 'drLampT', 1, 1);
}
// ---------- the mantelpiece: clock, ginger jars and the portrait over it ----------
function drMantel() {
  const B = SB, fx = DR.fx, Y = DR.FH, z = -3.32, M = MATS.drMahog;
  B.add(boxG(0.25, 0.22, 0.13), M, mtx(fx, Y + 0.13, z)); B.add(boxG(0.28, 0.025, 0.15), M, mtx(fx, Y + 0.0125, z)); B.add(boxG(0.27, 0.02, 0.14), M, mtx(fx, Y + 0.25, z));
  { const g = new THREE.CylinderGeometry(0.115, 0.115, 0.12, 20, 1, false, PI / 2, PI); g.rotateX(PI / 2); B.add(g, M, mtx(fx, Y + 0.26, z)); }
  for (const s of [-1, 1]) for (const t of [-1, 1]) B.add(new THREE.SphereGeometry(0.014, 8, 6), MATS.drBrass, mtx(fx + s * 0.11, Y + 0.01, z + t * 0.05));
  B.add(new THREE.TorusGeometry(0.03, 0.005, 5, 14, PI), MATS.drBrass, mtx(fx, Y + 0.375, z)); B.add(new THREE.SphereGeometry(0.016, 8, 6), MATS.drBrass, mtx(fx, Y + 0.38, z));
  B.add(new THREE.CircleGeometry(0.078, 32), MATS.drDial, mtx(fx, Y + 0.15, z + 0.067)); B.add(new THREE.TorusGeometry(0.081, 0.007, 6, 32), MATS.drBrass, mtx(fx, Y + 0.15, z + 0.068));
  drHands(fx, Y + 0.15, z + 0.072, 0.045, 0.065);
  for (const s of [-1, 1]) { const jx = fx + s * 0.74; B.add(drLathe([[0, 0], [0.06, 0], [0.075, 0.03], [0.11, 0.12], [0.115, 0.17], [0.09, 0.25], [0.055, 0.28], [0.058, 0.3], [0, 0.3]], 24, 2, 1), MATS.drBlueW, mtx(jx, Y, -3.27));
    B.add(drLathe([[0, 0.3], [0.068, 0.3], [0.06, 0.33], [0.02, 0.35], [0.026, 0.375], [0, 0.385]], 18, 2, 1), MATS.drBlueW, mtx(jx, Y, -3.27)); }
}
function drHands(x, y, z, lh, lm) {
  for (const [len, w, kind, dz] of [[lh, 0.01, 'h', 0], [lm, 0.0065, 'm', 0.002]]) { const g = new THREE.PlaneGeometry(w, len); g.translate(0, len * 0.38, 0); const m = new THREE.Mesh(g, MATS.drHand); m.position.set(x, y, z + dz); scene.add(m); DR.hands.push({ m, kind }); }
}
// ---------- the longcase clock to the right of the fireplace ----------
function drLongcase() {
  const B = SB, x = 3.55, z = -3.34, P = drP(B, x, 0, z, 0), M = MATS.drMahog, Bu = MATS.drBurl;
  P(boxG(0.54, 0.42, 0.32), M, 0, 0.23, 0); P(boxG(0.58, 0.04, 0.35), M, 0, 0.02, 0); P(boxG(0.56, 0.04, 0.34), M, 0, 0.45, 0);
  P(boxG(0.42, 1.1, 0.2), M, 0, 1.02, -0.035);
  for (const s of [-1, 1]) P(boxG(0.04, 1.1, 0.04), M, s * 0.19, 1.02, 0.085);
  { const sh = new THREE.Shape(); sh.moveTo(-0.17, -0.47); sh.lineTo(0.17, -0.47); sh.lineTo(0.17, 0.45); sh.lineTo(-0.17, 0.45); sh.lineTo(-0.17, -0.47); const h = new THREE.Path(); h.absarc(0, -0.08, 0.072, 0, TAU, true); sh.holes.push(h);
    const g = new THREE.ShapeGeometry(sh, 24); g.userData.metric = true; P(g, Bu, 0, 1.03, 0.102); }
  P(new THREE.TorusGeometry(0.076, 0.008, 6, 28), MATS.drBrass, 0, 0.95, 0.104); P(new THREE.CircleGeometry(0.074, 24), MATS.drGlass, 0, 0.95, 0.103);
  P(boxG(0.5, 0.05, 0.3), M, 0, 1.6, 0);
  P(boxG(0.52, 0.58, 0.3), M, 0, 1.92, 0);
  { const g = new THREE.CylinderGeometry(0.26, 0.26, 0.3, 24, 1, false, PI / 2, PI); g.rotateX(PI / 2); P(g, M, 0, 2.21, 0); }
  P(planeUV(0.34, 0.468, [0, 0, 1, 1]), MATS.drDialL, 0, 1.68 + 0.234, 0.152);
  for (const s of [-1, 1]) { P(cylG(0.018, 0.018, 0.56, 10), M, s * 0.235, 1.92, 0.14); for (const yy of [1.645, 2.195]) P(cylG(0.024, 0.024, 0.025, 10), MATS.drBrass, s * 0.235, yy, 0.14); }
  for (const [lx, ly] of [[-0.22, 2.25], [0.22, 2.25], [0, 2.5]]) { P(cylG(0.02, 0.03, 0.05, 10), M, lx, ly, 0.06); P(new THREE.SphereGeometry(0.028, 10, 8), MATS.drBrass, lx, ly + 0.05, 0.06); P(new THREE.ConeGeometry(0.012, 0.07, 8), MATS.drBrass, lx, ly + 0.11, 0.06); }
  drHands(x, 1.68 + 0.468 * 0.364, z + 0.156, 0.085, 0.125);
  DR.pendAt = [x, 1.55, z + 0.075]; DR.clockAt = [x, 1.4, z];
  aoBlob(x, z, 0.32, 0.22, 0.6); colRect(x, z, 0.3, 0.2, 0, 'clock');
}
// ---------- the writing desk, its chair and lamp ----------
function drDesk() {
  const B = SB, x = -2.2, z = 3.16, P = drP(B, x, 0, z, PI), M = MATS.drMahog, Bu = MATS.drBurl, W = 1.36, D = 0.68, H = 0.76;
  P(boxG(W, 0.035, D), M, 0, H - 0.0175, 0); P(planeUV(W - 0.16, D - 0.16, [0, 0, 2.4, 1.2]), MATS.drBaize, 0, H + 0.0012, 0, -PI / 2);
  for (const s of [-1, 1]) P(drStripG(W - 0.14, 0.012, 0.03), MATS.drGilt, 0, H + 0.0016, s * (D / 2 - 0.08), -PI / 2); for (const s of [-1, 1]) P(drStripG(D - 0.16, 0.012, 0.03), MATS.drGilt, s * (W / 2 - 0.07), H + 0.0016, 0, -PI / 2, 0, PI / 2);
  for (const s of [-1, 1]) { const lx = s * (W / 2 - 0.22); P(boxG(0.42, H - 0.09, D - 0.04), M, lx, (H - 0.09) / 2 + 0.05, 0); P(boxG(0.45, 0.05, D - 0.01), M, lx, 0.025, 0);
    for (let k = 0; k < 3; k++) { const yy = 0.16 + k * 0.19; P(boxG(0.37, 0.16, 0.012), Bu, lx, yy, D / 2 - 0.015); P(new THREE.SphereGeometry(0.012, 8, 6), MATS.drBrass, lx, yy, D / 2 - 0.004); } }
  P(boxG(W - 0.88, 0.1, 0.012), Bu, 0, H - 0.09, D / 2 - 0.03); P(boxG(W - 0.86, H - 0.15, 0.02), MATS.drMahogD, 0, (H - 0.15) / 2 + 0.05, -D / 2 + 0.03);
  // on the desk: lamp, inkstand and pen, letters and a photograph
  const L = (lx, lz) => { const c = Math.cos(PI), s = Math.sin(PI); return [x + lx * c + lz * s, z - lx * s + lz * c]; };
  { const [a, b] = L(-0.5, -0.2); drLamp(B, a, H, b, 'drLampD', 3, 1.05); }
  { const [a, b] = L(0.04, -0.2); B.add(boxG(0.28, 0.014, 0.15), MATS.drSilver, mtx(a, H + 0.007, b)); for (const t of [-1, 1]) { B.add(boxG(0.05, 0.05, 0.05), MATS.drCrystal, mtx(a + t * 0.07, H + 0.039, b)); B.add(cylG(0.018, 0.02, 0.016, 12), MATS.drSilver, mtx(a + t * 0.07, H + 0.072, b)); }
    addRod(B, MATS.drBlack, [a - 0.1, H + 0.018, b + 0.04], [a + 0.06, H + 0.018, b + 0.05], 0.0055, 8); addRod(B, MATS.drGold, [a + 0.04, H + 0.023, b + 0.05], [a + 0.065, H + 0.023, b + 0.05], 0.0016, 4); }
  { const [a, b] = L(0.24, 0.06); for (let k = 0; k < 3; k++) { const g = planeUV(0.2, 0.2, [k === 2 ? 0 : k * 0.5, k === 2 ? 0 : 0.34, k === 2 ? 1 : k * 0.5 + 0.48, k === 2 ? 0.28 : 1]); g.rotateX(-PI / 2); B.add(g, MATS.drLetters, mtx(a + k * 0.03, H + 0.002 + k * 0.0012, b + k * 0.02, 0, 0.25 - k * 0.3, 0, 1, 1, k === 2 ? 0.45 : 1)); } }
  { const [a, b] = L(0.5, -0.22); drPhotoFrame(B, a, H, b, PI + 0.25, 0.11, 0.14, 3); }
  aoBlob(x, z, 0.72, 0.38, 0.55); colRect(x, z, W / 2, D / 2, 0, 'desk');
  // the desk chair
  photoFor(() => photoPut('fauteuil', x, 0, 2.44, 0, 1), () => { const cz = 2.48, Q = drP(B, x, 0, cz, 0); for (const [lx, lz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) Q(latheG(DR_LEG(0.43), 10), M, lx, 0, lz);
    Q(roundBoxG(0.48, 0.07, 0.46, 0.025, 2), MATS.drBrocade, 0, 0.465, 0); Q(boxG(0.5, 0.04, 0.48), M, 0, 0.42, 0);
    for (const s of [-1, 1]) Q(boxG(0.035, 0.52, 0.035), M, s * 0.21, 0.72, 0.22, 0.08); Q(boxG(0.46, 0.06, 0.035), M, 0, 0.97, 0.24, 0.08); Q(boxG(0.14, 0.4, 0.02), Bu, 0, 0.72, 0.23, 0.08);
    aoBlob(x, cz, 0.3, 0.3, 0.45); colCirc(x, cz, 0.3, 'deskchair'); });
}
function drBookcase() {
  const B = SB, x = 2.36, z = 3.31, P = drP(B, x, 0, z, PI), M = MATS.drMahog, W = 1.5, H = 2.12, D = 0.36;
  for (const s of [-1, 1]) P(boxG(0.03, H, D), M, s * (W / 2 - 0.015), H / 2, 0); P(boxG(0.024, H - 0.14, D - 0.03), M, 0, H / 2, -0.005); P(boxG(W, H - 0.1, 0.015), MATS.drMahogD, 0, H / 2, -D / 2 + 0.008);
  P(boxG(W + 0.06, 0.08, D + 0.04), M, 0, H - 0.04, 0.01); P(boxG(W + 0.1, 0.03, D + 0.08), M, 0, H + 0.01, 0.015); P(boxG(W + 0.04, 0.1, D + 0.03), M, 0, 0.05, 0.01);
  for (const s of [-1, 0, 1]) P(boxG(0.034, H - 0.2, 0.012), MATS.drBurl, s * (W / 2 - 0.017), H / 2 + 0.01, D / 2 + 0.004);
  const shelves = [0.1, 0.5, 0.88, 1.24, 1.6, 1.96];
  for (let k = 0; k < shelves.length; k++) { P(boxG(W - 0.06, 0.022, D - 0.02), M, 0, shelves[k] + 0.011, 0); if (k === shelves.length - 1) break;
    const hB = shelves[k + 1] - shelves[k] - 0.045; for (const [a, b] of [[-W / 2 + 0.034, -0.014], [0.014, W / 2 - 0.034]]) drBookRow(P, a, b, shelves[k] + 0.0225, hB, D / 2 - 0.05); }
  drBust(B, x + 0.36, H + 0.025, z - 0.02, PI, 0.9);
  B.add(drLathe([[0, 0], [0.05, 0], [0.07, 0.04], [0.085, 0.12], [0.06, 0.2], [0.04, 0.22], [0.045, 0.24], [0, 0.24]], 20, 2, 1), MATS.drBlueW, mtx(x - 0.38, H + 0.025, z - 0.02));
  aoBlob(x, z, 0.78, 0.22, 0.6); colRect(x, z, W / 2, D / 2, 0, 'books');
}
function drCommode() {
  const B = SB, x = 0, z = 3.26, P = drP(B, x, 0, z, PI), M = MATS.drMahog, Bu = MATS.drBurl;
  for (const [lx, lz] of [[-0.5, 0.18], [0.5, 0.18], [-0.5, -0.18], [0.5, -0.18]]) P(latheG(DR_LEG(0.1), 8), M, lx, 0, lz);
  P(boxG(1.1, 0.72, 0.46), M, 0, 0.46, 0); P(boxG(1.14, 0.03, 0.49), MATS.drMarble, 0, 0.835, 0.005);
  for (let k = 0; k < 3; k++) { const yy = 0.22 + k * 0.22; P(boxG(1.0, 0.19, 0.012), Bu, 0, yy, 0.235); for (const s of [-1, 1]) P(new THREE.TorusGeometry(0.02, 0.004, 5, 12, PI), MATS.drBrass, s * 0.28, yy - 0.01, 0.245, 0, 0, PI); }
  drPhotoFrame(B, x - 0.36, 0.85, z - 0.05, PI + 0.25, 0.12, 0.16, 0); drPhotoFrame(B, x + 0.38, 0.85, z - 0.06, PI - 0.3, 0.12, 0.16, 1);
  drBust(B, x + 0.02, 0.85, z - 0.04, PI, 1.25);
  aoBlob(x, z, 0.6, 0.28, 0.55); colRect(x, z, 0.57, 0.25, 0, 'commode');
}
function drGramophone() {
  const B = SB, x = 3.86, z = 3.02, ry = -2.36, P = drP(B, x, 0, z, ry), M = MATS.drMahog;
  P(boxG(0.48, 0.78, 0.48), M, 0, 0.39, 0); P(boxG(0.5, 0.03, 0.5), M, 0, 0.795, 0); P(boxG(0.4, 0.5, 0.012), MATS.drBurl, 0, 0.42, 0.242);
  P(cylG(0.16, 0.16, 0.02, 32), MATS.drFelt, 0, 0.82, 0.03);
  P(cylG(0.018, 0.022, 0.06, 10), MATS.drBrass, 0.16, 0.84, -0.14);
  { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.16, 0.87, -0.14), new THREE.Vector3(0.12, 0.88, 0.0), new THREE.Vector3(0.04, 0.86, 0.06)); P(new THREE.TubeGeometry(c, 10, 0.008, 6, false), MATS.drBrass, 0, 0, 0); P(boxG(0.03, 0.025, 0.04), MATS.drBrass, 0.04, 0.855, 0.065); }
  drHorn(P);
  { const g = new THREE.CylinderGeometry(0.15, 0.15, 0.004, 40); const rec = new THREE.Mesh(g, MATS.drBlack); const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.0045, 24), MATS.drWrapR); rec.add(lab);
    const w = new THREE.Vector3(0, 0.832, 0.03).applyMatrix4(mtx(x, 0, z, 0, ry, 0)); rec.position.copy(w); DR.record = rec; }
  DR.gramoAt = [x, 1.0, z]; hitBox('Gramophone', x, 0.9, z, 0.6, 0.6, 0.6, 'gramo');
  aoBlob(x, z, 0.3, 0.3, 0.55, ry); colRect(x, z, 0.27, 0.27, ry, 'gramophone');
}
// the console against the north wall with the decanter, glasses and flowers
function drConsole() {
  const B = SB, x = -2.25, z = -3.27, M = MATS.drMahog;
  addBox(B, M, 0.95, 0.035, 0.42, x, 0.7825, z); addBox(B, M, 0.9, 0.09, 0.38, x, 0.72, z);
  for (const [lx, lz] of [[-0.42, 0.17], [0.42, 0.17], [-0.42, -0.17], [0.42, -0.17]]) B.add(latheG([[0, 0], [0.015, 0], [0.02, 0.05], [0.016, 0.4], [0.026, 0.6], [0.028, 0.68], [0, 0.68]], 10), M, mtx(x + lx, 0, z + lz));
  addBox(B, M, 0.86, 0.02, 0.32, x, 0.12, z);
  const Y = 0.8; B.add(boxG(0.36, 0.012, 0.24), MATS.drSilver, mtx(x + 0.18, Y + 0.006, z + 0.02));
  B.add(drLathe([[0, 0], [0.055, 0], [0.065, 0.02], [0.07, 0.1], [0.06, 0.15], [0.025, 0.2], [0.02, 0.26], [0.028, 0.27], [0, 0.27]], 20), MATS.drCrystal, mtx(x + 0.12, Y + 0.012, z + 0.02));
  B.add(latheG([[0, 0], [0.052, 0], [0.062, 0.02], [0.066, 0.09], [0, 0.1]], 18), MATS.drWhisky, mtx(x + 0.12, Y + 0.014, z + 0.02)); B.add(new THREE.SphereGeometry(0.03, 12, 8), MATS.drCrystal, mtx(x + 0.12, Y + 0.3, z + 0.02));
  for (const t of [0, 1]) B.add(drLathe([[0, 0], [0.03, 0], [0.03, 0.006], [0.006, 0.012], [0.005, 0.05], [0.03, 0.065], [0.035, 0.11], [0.032, 0.11], [0.026, 0.07], [0, 0.06]], 16), MATS.drCrystal, mtx(x + 0.24 + t * 0.075, Y + 0.012, z + 0.06 - t * 0.07));
  drFlowers(CB, x - 0.26, Y, z + 0.02, MATS.drFlW, 0.46); drFlowers(XB, x - 0.26, Y, z + 0.02, MATS.drFlR, 0.46, MATS.drHolly);
  aoBlob(x, z, 0.5, 0.24, 0.45); colRect(x, z, 0.48, 0.22, 0, 'console');
}
function drMirror() {
  const B = SB, zc = -1.3, y = 2.12, w = 1.0, h = 1.34, fw = 0.1, p = drOnWall(DR_WE, zc, y, 0.035), M0 = mtx(p.x, p.y, p.z, 0, p.ry, 0), L = (g, m, lx, ly, lz, rx, ry, rz) => B.add(g, m, M0.clone().multiply(mtx(lx, ly, lz, rx || 0, ry || 0, rz || 0)));
  L(new THREE.PlaneGeometry(w, h), MATS.drMirror, 0, 0, 0.004); L(boxG(w + fw * 2, h + fw * 2, 0.03), MATS.drMahogD, 0, 0, -0.018);
  for (const s of [-1, 1]) { L(drStripG(w + fw * 2, fw, fw * 2.72), MATS.drGilt, 0, s * (h / 2 + fw / 2), 0.012, s * 0.35, 0, 0); L(drStripG(h + fw * 2, fw, fw * 2.72), MATS.drGilt, s * (w / 2 + fw / 2), 0, 0.012, 0, -s * 0.35, PI / 2); }
  L(drStripG(0.8, 0.18, 0.18 * 1.83), MATS.drCornice, 0, h / 2 + fw + 0.08, 0.02); L(drStripG(0.84, 0.03, 0.08), MATS.drGilt, 0, h / 2 + fw + 0.18, 0.025);
  DR.mirrorTop = [p.x - 0.03, y + h / 2 + fw + 0.2, zc];
}
function drPictures() {
  const B = SB, fx = DR.fx;
  drFrame(B, DR_WN, fx, 2.66, 0.92, 1.22, 0.1, MATS.drPEarl, [0.12, 0, 0.88, 1]);
  drFrame(B, DR_WS, -2.2, 2.2, 0.7, 0.92, 0.085, MATS.drPLady, [0.12, 0, 0.88, 1]);
  drFrame(B, DR_WS, 0, 2.18, 1.2, 0.9, 0.09, MATS.drPLand, [0, 0.12, 1, 0.87]);
  drFrame(B, DR_WS, 3.65, 2.15, 0.55, 0.68, 0.07, MATS.drPVic, [0.09, 0, 0.91, 1]);
  DR.frameTops = [[fx, 2.66 + 0.61 + 0.1, -3.43, 0], [-2.2, 2.2 + 0.46 + 0.085, 3.43, PI], [0, 2.18 + 0.45 + 0.09, 3.43, PI], [3.65, 2.15 + 0.34 + 0.07, 3.43, PI]];
}
// A garland run along pts ([x, y, dz]) in the plane z = zc, w0 wide; at the ends flagged in tips [start, end] it narrows to 40 %
// over 22 cm and thins out over the last 14 cm (aTip, MATS.drGarlandT). base: pts are the run's bottom edge (it stands on a shelf).
function drGarRun(pts, w0, zc, tips, tileL, base) {
  const n = pts.length, L = [0], ss = x => x * x * (3 - 2 * x); for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[n - 1], pos = [], uv = [], tip = [], idx = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const d = Math.min(tips[0] ? L[i] : 1e9, tips[1] ? tot - L[i] : 1e9), wk = 0.4 + 0.6 * ss(clamp(d / 0.22, 0, 1)), t = clamp(d / 0.14, 0, 1);
    for (const s of [1, -1]) { const o = base ? (s > 0 ? w0 * wk : 0) : s * w0 * wk / 2; pos.push(pts[i][0] - ty * o, pts[i][1] + tx * o, zc + (pts[i][2] || 0)); uv.push(L[i] / tileL, s > 0 ? 1 : 0); tip.push(t); } }
  for (let i = 0; i < n - 1; i++) { const a = 2 * i; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aTip', new THREE.Float32BufferAttribute(tip, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// ---------- Christmas: the tree, presents, greenery on the mantel and the pictures, oranges and spice ----------
function drXmas() {
  const B = XB, [tx, tz] = DR.tree, y0 = 0.42, y1 = 2.22, R0 = 0.66, coneR = y => R0 * Math.pow(clamp((y1 - y) / (y1 - y0), 0, 1), 0.92) + 0.03;
  B.add(latheG([[0, 0], [0.22, 0], [0.27, 0.3], [0.295, 0.33], [0.29, 0.345], [0.26, 0.33], [0, 0.33]], 24), MATS.drBrass, mtx(tx, 0, tz));
  for (let k = 0; k < 3; k++) B.add(new THREE.TorusGeometry(0.235 + k * 0.022, 0.006, 5, 32), MATS.drBrass, mtx(tx, 0.06 + k * 0.1, tz, PI / 2, 0, 0));
  B.add(cylG(0.045, 0.065, y1 - 0.3, 8), MATS.drBark, mtx(tx, (y1 + 0.3) / 2, tz));
  { const g = new THREE.ConeGeometry(R0 * 0.62, y1 - y0, 16, 1, true); B.add(g, MATS.drTreeCore, mtx(tx, (y0 + y1) / 2 - 0.02, tz)); }
  if (DR.img.spruce) { let tier = 0; for (let y = y0; y < y1 - 0.04; y += 0.095, tier++) { const R = coneR(y), n = Math.max(4, Math.round(5 + R * 14));
      for (let i = 0; i < n; i++) { const a = (i + (tier % 2) * 0.5) / n * TAU + rnd(-0.18, 0.18), L = R * rnd(1.15, 1.35) + 0.06, s = L / Math.SQRT2, dr = 0.28 + rnd(0, 0.18);
        const g = new THREE.PlaneGeometry(s, s); g.rotateZ(-PI / 4); g.translate(L / 2 - 0.02, 0, 0);
        const g1 = g.clone(); g1.rotateX(-PI / 2); g1.rotateZ(-dr); B.add(g1, MATS.drSpruce, mtx(tx, y, tz, 0, a, 0));
        const g2 = g.clone(); g2.rotateX(rnd(-0.3, 0.3)); g2.rotateZ(-dr); B.add(g2, MATS.drSpruce, mtx(tx, y + 0.02, tz, 0, a + 0.1, 0)); } }
    for (let k = 0; k < 5; k++) { const g = new THREE.PlaneGeometry(0.2, 0.2); g.rotateZ(PI / 4); g.translate(0, 0.08, 0); B.add(g, MATS.drSpruce, mtx(tx, y1 - 0.12 + k * 0.02, tz, rnd(-0.2, 0.2), k * 1.3, 0)); } }
  // baubles, lights, a bead garland, bows and the star
  for (let i = 0; i < 70; i++) { const y = rnd(y0 + 0.1, y1 - 0.22), a = rnd(TAU), r = coneR(y) * rnd(0.85, 0.98), s = rnd(0.028, 0.045) * (1.15 - (y - y0) / 3), m = i % 5 === 0 ? MATS.drOrnS : i % 3 === 0 ? MATS.drOrnG : MATS.drOrnR, x = tx + Math.cos(a) * r, z = tz + Math.sin(a) * r;
    B.add(new THREE.SphereGeometry(s, 14, 10), m, mtx(x, y - s, z)); B.add(cylG(0.006, 0.006, 0.01, 6), MATS.drOrnG, mtx(x, y + 0.004, z)); }
  for (let i = 0; i < 140; i++) { const t = i / 140, y = y0 + 0.06 + t * (y1 - y0 - 0.14), a = t * TAU * 10.5 + 0 * rnd(-0.15, 0.15), r = coneR(y) * 0.98, x = tx + Math.cos(a) * r, z = tz + Math.sin(a) * r;
    B.add(new THREE.SphereGeometry(0.008, 6, 4), MATS.drTreeBulb, mtx(x, y, z)); halo(x, y, z, 0.055, [1, 0.66, 0.32], 2); }
  for (let i = 0; i < 260; i++) { const t = i / 260, turn = t * 6, y = y0 + 0.15 + t * (y1 - y0 - 0.3) - 0.05 * Math.sin(fract(turn) * PI), a = turn * TAU + 1.0, r = coneR(y) * 0.99;
    B.add(new THREE.SphereGeometry(0.0065, 5, 4), MATS.drOrnG, mtx(tx + Math.cos(a) * r, y, tz + Math.sin(a) * r)); }
  for (let i = 0; i < 10; i++) { const y = y0 + 0.2 + i * 0.13, a = i * 2.4 + 0.5, r = coneR(y) * 0.96, x = tx + Math.cos(a) * r, z = tz + Math.sin(a) * r, Q = drP(B, x, y, z, a + PI / 2);
    for (const s of [-1, 1]) Q(ellG(0.03, 0.018, 0.01, 10, 6), MATS.drRibbon, s * 0.026, 0, 0, 0, 0, s * 0.4); Q(new THREE.SphereGeometry(0.011, 8, 6), MATS.drRibbon, 0, 0, 0.004); for (const s of [-1, 1]) Q(boxG(0.012, 0.05, 0.003), MATS.drRibbon, s * 0.012, -0.03, 0, 0, 0, s * 0.3); }
  { const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + PI / 2, r = k % 2 ? 0.042 : 0.105; k ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1 }); g.translate(0, 0, -0.012); B.add(g, MATS.drStar, mtx(tx, y1 + 0.1, tz, 0, Math.atan2(-tx, -tz), 0)); halo(tx, y1 + 0.1, tz, 0.35, [1, 0.85, 0.55], 2); }
  // presents round the tub
  const gifts = [[0.52, 0.22, 0.32, 0.22, 0.26, MATS.drWrapR, MATS.drRibbonG, 0.3], [0.3, 0.52, 0.24, 0.3, 0.24, MATS.drWrapH, MATS.drRibbon, -0.2], [-0.12, 0.56, 0.42, 0.14, 0.3, MATS.drTartan, MATS.drRibbonG, 0.1], [0.62, -0.18, 0.22, 0.17, 0.22, MATS.drWrapH, MATS.drRibbon, 0.6], [0.66, 0.5, 0.18, 0.12, 0.18, MATS.drWrapR, MATS.drRibbonG, -0.4], [0.36, 0.3, 0.16, 0.1, 0.2, MATS.drTartan, MATS.drRibbon, 0.9, 0.22]];
  for (const [dx, dz, w, h, d, m, rb, ry, y0g] of gifts) { const gx = tx + dx, gz = tz + dz, yb = y0g || 0, Q = drP(B, gx, yb, gz, ry);
    Q(boxG(w, h, d), m, 0, h / 2, 0); Q(boxG(w + 0.004, h + 0.004, 0.026), rb, 0, h / 2, 0); Q(boxG(0.026, h + 0.004, d + 0.004), rb, 0, h / 2, 0);
    for (const s of [-1, 1]) Q(new THREE.TorusGeometry(0.03, 0.009, 5, 12), rb, s * 0.026, h + 0.022, 0, 0, s * 0.5, 0, 1, 0.75, 1); Q(new THREE.SphereGeometry(0.013, 8, 6), rb, 0, h + 0.012, 0); aoBlob(gx, gz, w * 0.7, d * 0.7, 0.35, ry); }
  // garland swags along the mantelpiece, with holly where they're caught up
  const fx = DR.fx, xa = fx - DR.FW / 2 - 0.02, xb = fx + DR.FW / 2 + 0.02, zf = -3.06, Y = DR.FH;
  if (MATS.drGarland.map) { const swag = (x0, x1, sag) => { const n = 24, w = 0.2, g = new THREE.PlaneGeometry(1, 1, n, 1), p = g.attributes.position, uv = g.attributes.uv; let len = 0, px = 0, py = 0;
      for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(x0, x1, t), y = Y - 0.03 - sag * Math.sin(PI * t); if (i) len += Math.hypot(x - px, y - py); px = x; py = y;
        for (const row of [0, 1]) { const k = row * (n + 1) + i; p.setXYZ(k, x, y + (row ? -w / 2 : w / 2), zf + 0.03 * Math.sin(PI * t)); uv.setXY(k, len / (w * 2.18), row ? 0 : 1); } }
      g.computeVertexNormals(); B.add(g, MATS.drGarland, null); };
    swag(xa, fx - 0.2, 0.17); swag(fx + 0.2, xb, 0.17);
    // the drops beside the chimneypiece hang a little further and thin out at the bottom; the run along the shelf thins out at both ends
    for (const [x, sx] of [[xa - 0.01, -1], [xb + 0.01, 1]]) { const pts = []; for (let i = 0; i <= 18; i++) { const t = i / 18; pts.push([x + sx * 0.012 * Math.sin(t * PI * 0.9), Y - 0.02 - 0.6 * t, 0.006 * Math.sin(PI * t)]); }
      B.add(drGarRun(pts, 0.2, zf + 0.01, [true, true], 0.2 * 2.18), MATS.drGarlandT, null); }   // the top starts inside the swag, thinned too so no edge shows above it
    { const L = xb - xa - 0.1, pts = []; for (let i = 0; i <= 24; i++) pts.push([fx - L / 2 + L * i / 24, Y - 0.005, 0]); B.add(drGarRun(pts, 0.16, -3.28, [true, true], 0.16 * 2.18, true), MATS.drGarlandT, null); } }
  const holly = (x, y, z, s, ry, rx) => { if (!MATS.drHolly.map) return; const g = new THREE.PlaneGeometry(s, s); B.add(g, MATS.drHolly, mtx(x, y, z, rx || 0, ry || 0, 0)); };
  for (const x of [xa + 0.04, fx - 0.2, fx + 0.2, xb - 0.04]) holly(x, Y - 0.04, zf + 0.04, 0.2, 0, -0.2);
  for (const [x, y, z, ry] of DR.frameTops) { holly(x - 0.09, y - 0.03, z + (ry ? -0.075 : 0.075), 0.24, ry + 0.3, 0); holly(x + 0.09, y - 0.035, z + (ry ? -0.08 : 0.08), 0.24, ry - 0.3, 0); }
  if (DR.mirrorTop) { const [x, y, z] = DR.mirrorTop; holly(x, y, z - 0.12, 0.26, -PI / 2 + 0.4); holly(x, y, z + 0.12, 0.26, -PI / 2 - 0.4); }
  // a silver bowl of oranges, cloves and cinnamon on the sofa table
  { const bx = 3.36, bz = 0.22, Y2 = 0.6; B.add(latheG([[0, 0], [0.04, 0], [0.045, 0.02], [0.06, 0.025], [0.11, 0.06], [0.125, 0.085], [0.118, 0.087], [0.1, 0.065], [0, 0.04]], 24), MATS.drSilver, mtx(bx, Y2, bz));
    for (let k = 0; k < 6; k++) { const a = k * 1.05, r = k < 5 ? 0.06 : 0, y = Y2 + 0.075 + (k < 5 ? 0 : 0.045); B.add(new THREE.SphereGeometry(0.034, 14, 10), MATS.drOrange, mtx(bx + Math.cos(a) * r, y, bz + Math.sin(a) * r));
      if (k % 2 === 0) for (let c = 0; c < 6; c++) { const u = c / 6 * TAU, v = 0.6; B.add(new THREE.SphereGeometry(0.004, 4, 3), MATS.drClove, mtx(bx + Math.cos(a) * r + Math.cos(u) * 0.034 * Math.sin(v), y + 0.034 * Math.cos(v), bz + Math.sin(a) * r + Math.sin(u) * 0.034 * Math.sin(v))); } }
    for (let k = 0; k < 5; k++) B.add(cylG(0.006, 0.006, 0.11, 6), MATS.drCinnamon, mtx(bx + 0.13 + (k % 3) * 0.012, Y2 + 0.008 + Math.floor(k / 3) * 0.011, bz + 0.1 + (k % 2) * 0.01, PI / 2, 0.4, 0));
    B.add(new THREE.TorusGeometry(0.02, 0.004, 5, 12), MATS.drRibbon, mtx(bx + 0.14, Y2 + 0.012, bz + 0.105, 0, 0.4, 0)); }
}
