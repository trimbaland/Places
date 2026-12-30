// ---------- La Suite Gustave Eiffel, the v117 pass (Dec 2026): what looked weakest, and the headset's budget ----------
// Batches by room so that rooms out of sight aren't drawn, a city without the faces nobody can see, near things drawn first,
// a laid table, the French garden on the slope down to the river, the bathroom's mirror.
const GEZ = { E: [-5.6, -4.2, 9.4, 9.0] };
// everything built so far becomes one zone's own batches
function geZone(name) { geFuse(SB); SB.build(scene, name); const r = new RegExp('^' + name + ':'); scene.traverse(o => { if (o.isMesh && r.test(o.name)) o.userData.bakeMe = true; }); }
// plain colours share a few materials, the colour on the vertices: a zone's brass, gilt and silver are one draw, not four
const GE_FUSE = [['geXM', /^ge(Macaron|Mac[PGYF]|Cream|BookR|LacqG|Brick|Log|MarbleW|Soil|Black|Mahog|Kerb|MarkW|Gravel|HedgeF|Hull)$/, 0.62, 0], ['geXG', /^ge(Porc|Lacq|GlassBk|TvS|Bottle|BlackM|WinDark)$/, 0.12, 0], ['geXB', /^ge(Gold|GoldM|Brass|Bronze|Silver|Chrome|TowerG)$/, 0.33, 0.75], ['geXS', /^ge(IronF|IronB|IronO|IronS|IronG|ZincP|CarB|CarW|Cutl)$/, 0.45, 0.38], ['geHFa', /^geHF[wg]?$/], ['geHBa', /^geHB[wg]?$/]];
function geFuse(B) { for (const [n, re, ro, me] of GE_FUSE) { const L = [...B.b.values()].filter(k => re.test(k.mat.name)); if (L.length < 2 && !/a$/.test(n)) continue; if (!L.length) continue;
    let env = 0, nv = 0; for (const k of L) { const c = k.mat.color; for (const g of k.list) { const q = g.attributes.position.count, a = new Float32Array(q * 3), h = k.mat.vertexColors && g.attributes.color; for (let i = 0; i < q; i++) { a[i * 3] = c.r * (h ? h.getX(i) : 1); a[i * 3 + 1] = c.g * (h ? h.getY(i) : 1); a[i * 3 + 2] = c.b * (h ? h.getZ(i) : 1); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); env += (k.mat.envMapIntensity === undefined ? 1 : k.mat.envMapIntensity) * q; nv += q; } }
    const out = env / nv < 0.35, key = ro === undefined ? n : n + (out ? 'o' : 'i'); if (!MATS[key]) { stdMat(key, { color: 0xffffff, roughness: ro, metalness: me, envMapIntensity: out ? 0.12 : 0.95, tile: 1 }, { noWet: true, key: 'gefuse' }); geLite(); } const M = MATS[key]; M.vertexColors = true;
    const bk = { mat: M, list: [] }; for (const k of L) { bk.list.push(...k.list); B.b.delete(k.mat); } B.b.set(M, bk); } }
// the open doors stand still: one batch instead of three draws a leaf (a mirrored leaf's triangles are turned round)
function geDoorFuse() { const B = new Builder(), D = []; for (const g of GE.leaves || []) { g.updateMatrixWorld(true); g.traverse(o => { if (!o.isMesh) return; const q = o.geometry.clone().applyMatrix4(o.matrixWorld); if (o.matrixWorld.determinant() < 0) { const I = q.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } } let bk = B.b.get(o.material); if (!bk) B.b.set(o.material, bk = { mat: o.material, list: [] }); bk.list.push(q); }); D.push(g); }
  for (const g of D) scene.remove(g); GE.leaves = []; B.build(scene, 'geDoor').forEach(o => { o.castShadow = o.material !== MATS.geGlass; o.receiveShadow = true; }); }
// small bouquets get petals of four faces instead of nine
function geSmallPetals(fn) { const keep = {}; for (const r of [0, 0.05, 0.06, 0.12, 0.2, 0.25, 0.35]) { const k = r.toFixed(2) + 3, a = kitPetalG(r, 3); keep[k] = a; KITF[k] = kitPetalG(r, 2); } fn(); Object.assign(KITF, keep); }
// the small things outdoors (river, bridges, gardens, landmarks) are one batch
let geOB = null;
function geOut(B) { if (!geOB) geOB = new Builder(); for (const [m, k] of B.b) { const o = geOB.b.get(m); if (o) o.list.push(...k.list); else geOB.b.set(m, k); } B.b.clear(); }
function geOutFlush() { geFuse(geOB); geOB.build(scene, 'geOut').forEach(m => { m.userData.noEnv = true; m.receiveShadow = true; }); geOB = null; }
// ---------- cheaper materials: one roughness number, relief only where it's looked at closely, no site map (the baked light knows the contact shade) ----------
function geLite() {
  const stub = 'vec2 sUV=vec2(0.0); float inSite=0.0; vec4 siteS=vec4(1.0,0.0,0.0,1.0); float hab=9.0; float aoK=0.0; float covK=0.0;';
  for (const n of ['geCeil', 'gePlaster', 'gePaint', 'geIvory', 'geSlab', 'geLimeO', 'geSilk', 'gePanel']) if (MATS[n]) MATS[n].shadowSide = THREE.DoubleSide;   // or the low sun draws a bright line down the foyer's corners
  for (const n in MATS) { const m = MATS[n]; if (!/^ge/.test(n) || !m || !m.isMeshStandardMaterial || m.userData.geLt) continue; m.userData.geLt = 1;
    if (m.roughnessMap) { const v = m.roughnessMap.userData && m.roughnessMap.userData.mean; m.roughness = Math.min(1, m.roughness * (v === undefined ? 0.8 : v)); m.roughnessMap = null; }
    if (/^ge(Silk|Panel|Linen|LinenW|Bed|Throw|DamC|Velvet|VelB|VelM|SilkO|Oak|Mahog|Marq|LimeO|DmskP|Cmar|Calac|CalacV|Emper|Marble|PorcJ|Aub|Stripe|Voile|HF.?|HB.?|Grd|DecoF|Zinc|ZincI|Quai|Asph|AsphM|Cob|Pave|LeathI|Teak|Canvas)$/.test(n)) m.normalMap = null;
    if (/^ge(StoneF|LimeF|Peb)$/.test(n)) continue; const o = m.onBeforeCompile, ck = m.customProgramCacheKey.bind(m);
    m.onBeforeCompile = function (sh, r) { o.call(this, sh, r); sh.fragmentShader = sh.fragmentShader.replace(PATCH_SITE, () => stub); }; m.customProgramCacheKey = () => ck() + 'ns'; } }
// ---------- the city's meshes: triangles that face away from everywhere you can stand go, the rest is cut into sectors round the terrace ----------
function geTrim(o, ns) { const g = o.geometry; if (!g.index || !o.material || o.material.side !== THREE.FrontSide) return [o]; const P = g.attributes.position.array, I = g.index.array, E = GEZ.E, small = /^geCity/.test(o.name), sec = Array.from({ length: ns }, () => []);
  for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    // the best of the box's corners for this plane: x -5.6..9.4, y -0.2..2.6, z -4.2..9
    const d = nx * ((nx > 0 ? E[2] : E[0]) - P[a]) + ny * ((ny > 0 ? 2.6 : -0.2) - P[a + 1]) + nz * ((nz > 0 ? E[3] : E[1]) - P[a + 2]); if (d <= 0) continue;
    if (small) { const wx = ux - vx, wy = uy - vy, wz = uz - vz, e = Math.sqrt(Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, wx * wx + wy * wy + wz * wz)), r = Math.hypot(P[a] - 7, P[a + 1] - 1.5, P[a + 2] + 1) - 8; if (r > 40 && Math.sqrt(nx * nx + ny * ny + nz * nz) / e < r * 0.0006) continue; }   // thinner than a pixel from here
    const mx = (P[a] + P[b] + P[c]) / 3 - 7, mz = (P[a + 2] + P[b + 2] + P[c + 2]) / 3 + 1; let k = Math.floor((Math.atan2(mx, -mz) / TAU + 0.5) * ns); if (k >= ns) k = ns - 1; sec[k].push(I[i], I[i + 1], I[i + 2]); }
  const out = []; sec.forEach((L, k) => { if (!L.length) return; const map = new Map(), idx = new (L.length > 65535 ? Uint32Array : Uint16Array)(L.length); for (let i = 0; i < L.length; i++) { let q = map.get(L[i]); if (q === undefined) { q = map.size; map.set(L[i], q); } idx[i] = q; }
    const q = new THREE.BufferGeometry(); for (const n in g.attributes) { const A = g.attributes[n], z = A.itemSize, a = new A.array.constructor(map.size * z); for (const [s, t] of map) for (let c = 0; c < z; c++) a[t * z + c] = A.array[s * z + c]; q.setAttribute(n, new THREE.BufferAttribute(a, z, A.normalized)); }
    q.setIndex(new THREE.BufferAttribute(idx, 1)); const m = new THREE.Mesh(q, o.material); m.name = o.name.replace(':', k + ':'); if (m.name === o.name) m.name += k; m.castShadow = false; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; m.userData = Object.assign({}, o.userData); scene.add(m); out.push(m); });
  scene.remove(o); g.dispose(); return out; }
function geTrimCity() { const L = []; scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && /^ge(City|Street|Out|Ground)\b/.test(o.name)) L.push(o); });
  for (const o of L) geTrim(o, LEAN.on && !window.__noCut ? 1 : /^geCity:ge(Lime|Zinc)/.test(o.name) ? 5 : /^geCity:ge(HF|HB)/.test(o.name) ? 3 : /^geGround/.test(o.name) ? 3 : /^geCity:|LimeF/.test(o.name) ? 2 : 1); }
// ---------- what can't be seen from where you are isn't drawn (it still casts its shadow: onBeforeRender runs in the picture's pass only) ----------
function geCull() { const p = new THREE.Vector3(), L = GE.L;
  const terr = c => c.z < -0.1 || c.x > L.x1 + 0.1, bath = c => !terr(c) && c.x < GE.bath.x1 && c.z > GE.bath.z0 - 0.02, hall = c => !terr(c) && c.x < -0.15 && c.z > 4.5, bed = c => !terr(c) && c.x < -0.15 && c.z <= 4.5;
  const hide = (o, f) => { const b = o.onBeforeRender, a = o.onAfterRender, I = o.isInstancedMesh; o.onBeforeRender = (r, s, cam, g, m, gr) => { if (b) b.call(o, r, s, cam, g, m, gr); if (cam.isOrthographicCamera) return; p.setFromMatrixPosition(cam.matrixWorld); if (f(p)) { if (I) { o.userData.gdr = o.count; o.count = 0; } else { o.userData.gdr = o.geometry.drawRange.count; o.geometry.drawRange.count = 0; } } };
    o.onAfterRender = (...q) => { if (o.userData.gdr !== undefined) { if (I) o.count = o.userData.gdr; else o.geometry.drawRange.count = o.userData.gdr; o.userData.gdr = undefined; } if (a) a.apply(o, q); }; };
  scene.traverse(o => { if (!o.isMesh || o === skyMesh) return; const n = o.name || '';
    if (/^geBat:/.test(n)) hide(o, c => terr(c) || (c.x > 0 && !terr(c)));
    else if (/^geBed:|^model:bedroom|^geTD/.test(n)) hide(o, c => terr(c) || (c.x > 0 && c.z > 5));
    else if (/^geLiv:|^model:salon/.test(n)) hide(o, bath);
    else if (/^geStreet|^geCar[PGDL]$|^gePools/.test(n)) hide(o, c => !terr(c));   // the balustrade hides the avenue from anywhere indoors
    else if (/^geFoy:/.test(n)) hide(o, c => terr(c) || bath(c) || bed(c));
    else if (/^ge(City|Street|Chaillot|Iena|Landmarks|River|Ground|Garden|Out|Seine|Pools|FarB|FarR|Pots|Cards|Car[PGDL]|Boat|Band|Jet|Ter)|^eiffel|^art:|^nye/.test(n)) hide(o, c => bath(c) || hall(c)); }); }
// near things first, the ground and the river last: what's behind a wall or a balustrade is never shaded
const GE_ORD = [[/^model:|^geLiv:|^geBed:|^geBat:|^geFoy:/, -4], [/^geShl:|^geDoor/, -3], [/^geTer:/, -2], [/^geStreet|^geCar/, 1], [/^geCity|^geChaillot/, 2], [/^geCards|^art:/, 3], [/^geFar|^gePots/, 4], [/^geOut/, 5], [/^geGround/, 7], [/^geSeine/, 8]];
function geOrder() { scene.traverse(o => { if (!o.isMesh || !o.material || o.material.transparent || o.renderOrder || o === skyMesh) return; for (const [r, k] of GE_ORD) if (r.test(o.name || '')) { o.renderOrder = k; break; } }); }
// ---------- the bathroom's mirror: its own picture of the room, traced to the room's walls so it shifts with your head ----------
function geBathMirror() { const m = MATS.geMirrorB, b = GE.bath, v = a => 'vec3(' + a.map(q => q.toFixed(3)).join(', ') + ')'; GEZ.mc = [-3.6, 1.5, 6.35]; m.userData.roomMirror = true; const o = m.onBeforeCompile, ck = m.customProgramCacheKey;
  m.onBeforeCompile = function (s, r) { o.call(this, s, r); s.fragmentShader = s.fragmentShader.replace('uniform vec3 uEnvP; uniform vec3 uEnvA; uniform vec3 uEnvB; uniform float uEnvBox;', 'const vec3 uEnvP = ' + v(GEZ.mc) + '; const vec3 uEnvA = ' + v([b.x0, 0, b.z0]) + '; const vec3 uEnvB = ' + v([b.x1, b.H, b.z1]) + '; const float uEnvBox = 1.0;').replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directSpecular = vec3(0.0);'); };
  m.customProgramCacheKey = function () { return ck.call(this) + 'Mb'; }; }
// ---------- the laid table ----------
// a cloth over a square table: the top, then the sides falling in soft folds, the four corners hanging lower in points
function geDrape(B, x, y, z, hw, hd, drop, mat) { const n = 128, T = [0, 0.03, 0.1, 0.35, 0.65, 1], pos = [], uv = [], idx = [], per = 4 * (hw + hd), rc = 0.035;
  const at = s => { s = ((s % per) + per) % per; const S = [2 * hw, 2 * hd, 2 * hw, 2 * hd]; let k = 0; while (s > S[k]) s -= S[k++]; const L = S[k], e = Math.min(s, L - s), a = s - L / 2; return { p: [[a, hd], [hw, -a], [-a, -hd], [-hw, a]][k], n: [[0, 1], [1, 0], [0, -1], [-1, 0]][k], e, sd: s < L / 2 ? -1 : 1, k }; };
  for (let j = 0; j < T.length; j++) for (let i = 0; i <= n; i++) { const s = i / n * per, q = at(s), c = Math.exp(-Math.pow(q.e / 0.09, 2)), t = T[j], tan = [[1, 0], [0, -1], [-1, 0], [0, 1]][q.k];
    let nx = q.n[0] + tan[0] * q.sd * c, nz = q.n[1] + tan[1] * q.sd * c; const l = Math.hypot(nx, nz); nx /= l; nz /= l; const fold = Math.sin(s * 37 + 1.3 * Math.sin(s * 9)) * 0.6 + Math.sin(s * 61 + 2) * 0.4, out = 0.004 + 0.012 * Math.min(1, t * 12) + t * (0.02 + 0.05 * c) + 0.02 * fold * (1 - c) * Math.pow(t, 0.8);
    const cr = Math.max(0, rc - q.e) * 0.42; pos.push(x + q.p[0] + nx * out - (q.n[0] + tan[0] * q.sd) * cr * 0.7, y - drop * t * (1 + 0.36 * c) - (t > 0 ? 0.004 : 0), z + q.p[1] + nz * out - (q.n[1] + tan[1] * q.sd) * cr * 0.7); uv.push(s, -drop * t); }
  for (let j = 0; j < T.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.metric = true; B.add(g, mat, null);
  const top = new THREE.PlaneGeometry(2 * hw + 0.012, 2 * hd + 0.012, 1, 1).rotateX(-PI / 2); { const u = top.attributes.uv, p = top.attributes.position; for (let i = 0; i < 4; i++) u.setXY(i, p.getX(i), p.getZ(i)); } top.userData.metric = true; B.add(top, mat, mtx(x, y + 0.0005, z)); }
// one place: a gold-rimmed charger, a plate, a folded napkin with a ribbon, silver either side; (x, z) the plate's centre, local +z towards the diner
function geSetting(B, x, y, z, ry) { const M = MATS, P = kitP(B, x, y, z, ry); P(latheG([[0, 0.004], [0.085, 0.004], [0.1, 0.007], [0.145, 0.013], [0.147, 0.016], [0.143, 0.017], [0.1, 0.011], [0, 0.009]], 36), M.gePorc, 0, 0, 0); P(new THREE.TorusGeometry(0.145, 0.0022, 5, 48).rotateX(PI / 2), M.geGold, 0, 0.0155, 0);
  P(latheG([[0, 0.012], [0.06, 0.012], [0.1, 0.02], [0.102, 0.023], [0.07, 0.017], [0, 0.016]], 32), M.gePorc, 0, 0, 0); P(new THREE.TorusGeometry(0.1, 0.0014, 4, 40).rotateX(PI / 2), M.geGold, 0, 0.0225, 0);
  P(geRB(0.075, 0.014, 0.15, 0.005, 2), M.geLinenW, 0, 0.027, 0.0, 0, 0.12, 0); P(boxG(0.077, 0.0155, 0.014), M.geGold, 0, 0.0275, 0.0, 0, 0.12, 0);
  for (const [lx, w] of [[-0.185, 0.02], [-0.215, 0.018]]) { P(boxG(0.007, 0.003, 0.13), M.geCutl, lx, 0.004, 0.03); P(boxG(w, 0.003, 0.014), M.geCutl, lx, 0.005, -0.04); for (let k = -1; k <= 1; k++) P(boxG(0.0032, 0.003, 0.045), M.geCutl, lx + k * w * 0.4, 0.005, -0.068); }
  P(boxG(0.009, 0.004, 0.09), M.geCutl, 0.185, 0.004, 0.055); P(boxG(0.018, 0.0025, 0.12), M.geCutl, 0.183, 0.004, -0.04); }
// a book lying flat: boards, spine, the page block, a gilt line on the cover
function geBook(B, x, y, z, w, d, h, ry, mat) { const M = MATS, P = kitP(B, x, y, z, ry), t = 0.004; P(boxG(w, t, d), mat, 0, h - t / 2, 0); P(boxG(w, t, d), mat, 0, t / 2, 0); P(boxG(t, h, d), mat, -w / 2 + t / 2, h / 2, 0); P(boxG(w - 0.012, h - 2 * t, d - 0.012), M.geLinenW, 0, h / 2, 0);
  for (const [a, b, c, e] of [[0, d / 2 - 0.018, w - 0.034, 0.0025], [0, -d / 2 + 0.018, w - 0.034, 0.0025], [w / 2 - 0.018, 0, 0.0025, d - 0.036], [-w / 2 + 0.018, 0, 0.0025, d - 0.036]]) P(boxG(c, 0.0008, e), M.geGold, a, h + 0.0003, b); P(boxG(w * 0.42, 0.0008, d * 0.1), M.geGold, 0.01, h + 0.0003, -d * 0.16); }
// ---------- the garden on the slope between the avenue and the river (it was a flat chequerboard): walks and parterres are drawn in the ground's
// shader round the axis u = -15, which runs from your chair to the tower; the basin, its jet, the clipped cones and hedges stand here ----------
const GEP = { u: -15, s: 134.5 };
const GE_PARTERRE = `
vec4 geParterre(vec2 us, vec3 grav, vec3 lawn, float n2, float n3, vec2 w) { float a = abs(us.x + 15.0), v = us.y - 134.5, b = abs(v), W = max(w.x, w.y);
  float d1 = min(min(a - 5.0, 30.0 - a), min(b - 4.5, 33.0 - b)); d1 = min(d1, length(vec2(a, v)) - 17.0); float d2 = min(min(a - 34.0, 57.0 - a), min(b - 4.5, 33.0 - b)); float d = max(d1, d2);
  vec2 c = d1 > d2 ? vec2(a - 18.5, b - 20.0) / vec2(7.5, 8.5) : vec2(a - 45.5, b - 18.8) / vec2(7.0, 9.5); float e = length(c), we = W / 7.0, an = atan(c.y, c.x);
  float hedge = gePulse(d, 0.0, 0.9, W) + gePulse(d, 3.0, 3.6, W); float bed = gePulse(d, 0.9, 3.0, W);
  float r1 = 0.78 + 0.1 * cos(an * 4.0); hedge += gePulse(e, r1 - 0.07, r1 + 0.02, we) + gePulse(e, 0.3, 0.38, we); float bed2 = gePulse(e, 0.0, 0.3, we) + gePulse(e, r1 + 0.02, r1 + 0.17, we);
  float in_ = clamp(d / W + 0.5, 0.0, 1.0); vec3 fl = mix(vec3(0.62, 0.1, 0.16), vec3(0.8, 0.42, 0.5), smoothstep(0.35, 0.65, n3)); vec3 f2 = mix(vec3(0.72, 0.66, 0.5), vec3(0.75, 0.5, 0.14), smoothstep(0.4, 0.6, n3));
  float mow = gePT(us.x + us.y, 5.0, 2.5, w.x + w.y); vec3 col = lawn * (0.9 + 0.2 * mow); col = mix(col, fl, clamp(bed, 0.0, 1.0) * 0.8); col = mix(col, f2, clamp(bed2, 0.0, 1.0) * 0.75); col = mix(col, vec3(0.035, 0.075, 0.025), clamp(hedge, 0.0, 1.0));
  return vec4(mix(grav, col, in_), in_); }
`;
function geParterre() { const B = new Builder(), M = MATS, y = (u, s) => geGround(u, s), at = (u, s) => { const [x, z] = geP(u, s); return [x, y(u, s), z]; };
  // the round basin with its stone kerb and the jet
  { const [x, yy, z] = at(GEP.u, GEP.s), yk = yy + 0.7; B.add(latheG([[11.2, 0], [11.3, 0.55], [11.0, 0.7], [10.3, 0.7], [10.2, 0.3]], 48), M.geLimeF, mtx(x, yy, z)); B.add(new THREE.CircleGeometry(10.25, 40).rotateX(-PI / 2), M.geBasin, mtx(x, yk - 0.22, z)); B.add(latheG([[0, 0.9], [0.9, 0.9], [1.0, 0.75], [0.5, 0.5], [0.35, 0.2], [0.5, 0]], 14), M.geLimeF, mtx(x, yk - 0.3, z)); GEP.jet = [x, yk + 0.55, z]; }
  // clipped yew cones at the beds' corners, box hedges round the outer edge
  for (const sa of [-1, 1]) for (const sb of [-1, 1]) for (const [a, b] of [[28.6, 5.9], [28.6, 31.6], [6.4, 31.6], [35.4, 5.9], [55.6, 5.9], [35.4, 31.6], [55.6, 31.6]]) { const [x, yy, z] = at(GEP.u + sa * a, GEP.s + sb * b); B.add(new THREE.ConeGeometry(1.15, 3.6, 9, 1, true), M.geHedgeF, mtx(x, yy + 1.8, z)); }
  for (const sa of [-1, 1]) for (let k = 0; k < 8; k++) { const [x, yy, z] = at(GEP.u + sa * 61, 100 + k * 9.6); B.add(new THREE.SphereGeometry(1.5, 9, 6), M.geHedgeF, mtx(x, yy + 2.9, z)); B.add(cylG(0.09, 0.12, 1.8, 5), M.geIronS, mtx(x, yy + 0.9, z)); }
  geOut(B);
  { const m = new THREE.ShaderMaterial({ uniforms: { uTime: SHU.uTime, uC: { value: GEZ.jetC = new THREE.Color(1, 1, 1) } }, transparent: true, depthWrite: false, vertexShader: `varying vec2 vU; void main() { vU = uv; vec3 o = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, t = cameraPosition - o; float a = atan(t.x, t.z); gl_Position = projectionMatrix * viewMatrix * vec4(o + vec3(position.x * cos(a), position.y, -position.x * sin(a)), 1.0); }`,
      fragmentShader: `uniform float uTime; uniform vec3 uC; varying vec2 vU; float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() { float x = abs(vU.x - 0.5) * 2.0, y = vU.y; float up = (1.0 - smoothstep(0.03, 0.11, x)) * (1.0 - smoothstep(0.9, 1.0, y)); float sp = 0.62 * sqrt(max(1.0 - y, 0.0)); float fall = (1.0 - smoothstep(sp * 0.55, sp, x)) * smoothstep(0.0, 0.05, y); float d = n(vec2(vU.x * 26.0, y * 7.0 + uTime * 2.6)) * 0.6 + n(vec2(vU.x * 60.0, y * 15.0 + uTime * 4.0)) * 0.4;
  float a = clamp(up * 0.75 + fall * smoothstep(0.3, 0.8, d) * 0.55, 0.0, 0.9); gl_FragColor = vec4(uC, a);
#include <tonemapping_fragment>
#include <encodings_fragment>
}` }); m.name = 'geJet'; Object.assign(m.uniforms, SHU, { uTime: SHU.uTime, uC: { value: GEZ.jetC } }); const g = new THREE.PlaneGeometry(6.5, 11); g.translate(0, 5.5, 0); const o = new THREE.Mesh(g, m); o.name = 'geJet'; o.position.set(...GEP.jet); o.frustumCulled = false; o.userData.noEnv = true; scene.add(o); GEZ.jet = o; } }
function geBetterUpdate() { if (GEZ.jetC) { const a = SHU.uAmbCol.value, s = sunLight.color, k = sunLight.intensity; GEZ.jetC.setRGB(a.r * 0.9 + s.r * k * 0.13 + 0.03, a.g * 0.9 + s.g * k * 0.13 + 0.03, a.b * 0.9 + s.b * k * 0.13 + 0.03); } }
