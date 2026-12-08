// ===================== 18 PHOTO TEXTURES (shared) =====================
// Ollie's texture sheets arrive as flat-lit, seamless WebP tiles (the data modules). Each tile is decoded at load,
// flipped upright, given a relief map from its own fine light-and-dark detail and a shininess map, then registered
// in TEX like the painted textures so texMat() can use it.
function phImg(url) { return new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = url; }); }
function phBox(src, w, h, r) { const tmp = new Float32Array(w * h), out = new Float32Array(w * h), n = 2 * r + 1;
  for (let y = 0; y < h; y++) { const o = y * w; let s = 0; for (let k = -r; k <= r; k++) s += src[o + (k + w) % w]; for (let x = 0; x < w; x++) { tmp[o + x] = s / n; s += src[o + (x + r + 1) % w] - src[o + (x - r + w) % w]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let k = -r; k <= r; k++) s += tmp[((k + h) % h) * w + x]; for (let y = 0; y < h; y++) { out[y * w + x] = s / n; s += tmp[((y + r + 1) % h) * w + x] - tmp[((y - r + h) % h) * w + x]; } }
  return out; }
// decode one tile; draw() can paint on top (graffiti) before the pixels are read
function phTile(name, im, o) { const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'), W = cv.width, H = cv.height; g.drawImage(im, 0, 0); if (o.draw) o.draw(g, W, H);
  const src = g.getImageData(0, 0, W, H).data, col = new Uint8Array(W * H * 4), N = W * H, L = new Float32Array(N), gn = o.gain || 1;
  for (let y = 0; y < H; y++) col.set(src.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
  const cn = o.con || 1, cm = [0, 0, 0]; if (cn !== 1) { for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) cm[c] += col[i * 4 + c] / N; for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) col[i * 4 + c] = cm[c] + (col[i * 4 + c] - cm[c]) * cn; }
  for (let i = 0; i < N; i++) { if (gn !== 1) for (let c = 0; c < 3; c++) col[i * 4 + c] = Math.min(255, col[i * 4 + c] * gn); L[i] = (col[i * 4] * 0.299 + col[i * 4 + 1] * 0.587 + col[i * 4 + 2] * 0.114) / 255; if (!o.alpha) col[i * 4 + 3] = 255; }
  const f = phBox(L, W, H, o.fine || 1), c = phBox(phBox(L, W, H, 6), W, H, 6), hf = new Float32Array(N), rf = new Float32Array(N); let sd = 0;
  for (let i = 0; i < N; i++) { hf[i] = f[i] - c[i]; sd += hf[i] * hf[i]; } sd = Math.sqrt(sd / N) * 4 + 1e-4;
  for (let i = 0; i < N; i++) hf[i] /= sd;
  if (o.rows) for (let y = 0; y < H; y++) { let m = 0; for (let x = 0; x < W; x++) m += hf[y * W + x]; m /= W; for (let x = 0; x < W; x++) hf[y * W + x] = m * o.rows + hf[y * W + x] * (1 - o.rows); }
  if (o.alpha) { const A = new Float32Array(N); for (let i = 0; i < N; i++) A[i] = col[i * 4 + 3] / 255; const Ab = phBox(phBox(A, W, H, 2), W, H, 1); for (let i = 0; i < N; i++) hf[i] = Ab[i] * 0.9 + hf[i] * 0.12; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; rf[i] = o.rough(i, L[i], hf[i], col[i * 4] / 255, col[i * 4 + 1] / 255, col[i * 4 + 2] / 255, x / W, y / H, col, hf); }
  // o.height(L, W, H) -> 0..1 (1 = top) makes TEX[name].height for parallax relief; o.hNormal mixes it into the normal map, so the
  // lighting agrees with the relief (luminance alone can be the wrong way round: Santorini's white mortar is bright but sunk)
  let hh = null; if (o.height) { hh = o.height(L, W, H); if (o.hNormal) for (let i = 0; i < N; i++) hf[i] = hh[i] * o.hNormal + hf[i] * (o.hKeep === undefined ? 0.35 : o.hKeep); }
  texSet(name, col, hf, rf, W, H, o.k); if (hh) { const d = new Uint8Array(N * 4); for (let i = 0; i < N; i++) { const v = clamp(hh[i], 0, 1) * 255; d[i * 4] = v; d[i * 4 + 1] = v; d[i * 4 + 2] = v; d[i * 4 + 3] = 255; } TEX[name].height = dtex(d, W, H); }
  if (o.clampT) for (const t of ['map', 'normal', 'rough']) { TEX[name][t].wrapT = THREE.ClampToEdgeWrapping; TEX[name][t].needsUpdate = true; } }

const PH_IMG = {};
const phRough = (base, k) => (i, L, h) => clamp(base - h * k, 0.04, 1);
// decode every tile in spec ({ key: [texName, options] }) from data ({ key: dataURL }); resolves when done
function phLoad(data, spec, flag) { flag.ok = false; flag.n = 0; if (!data) return null;
  return (async () => { const keys = Object.keys(spec); for (const key of keys) { const [name, o] = spec[key], url = data[o.src || key] || (typeof LIB_TEXP !== 'undefined' ? LIB_TEXP[o.src || key] : null); if (!url) continue; const im = await phImg(url); if (!im) continue; if (o.keep) PH_IMG[key] = im; if (o.imgOnly) { flag.n++; continue; } phTile(name, im, o); if (o.aspect) TEX[name].map.repeat.set(1, o.aspect); flag.n++; await yieldFrame(); }
    flag.ok = flag.n >= Math.max(1, keys.length - 1); })(); }
// point an existing material at a photo tile (keeps its shader options); o: tile, color, metalness, ns (normal strength)
function phSwap(name, t, o) { const m = MATS[name], T = TEX[t]; if (!m || !T) return null; o = o || {};
  m.map = T.map; m.normalMap = T.normal; m.roughnessMap = T.rough; m.roughness = o.roughness !== undefined ? o.roughness : 1;
  if (o.tile) m.userData.tile = o.tile; if (o.color !== undefined) m.color = col(o.color); if (o.metalness !== undefined) m.metalness = o.metalness; if (o.ns) m.normalScale.set(o.ns, o.ns);
  if (o.emissiveMap) m.emissiveMap = T.map; m.needsUpdate = true; return m; }
// redraw the tile through a CSS filter (hue shifts for colourways); a no-op where canvas filters aren't supported
const phFilter = f => (g, W, H) => { g.save(); g.globalCompositeOperation = 'copy'; g.filter = f; g.drawImage(g.canvas, 0, 0); g.restore(); };
const PH_SDS = '{ vec3 tx = diffuseColor.rgb / max(diffuse, vec3(0.02)); float gl = dot(tx, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(vec3(gl), tx, 0.3) * diffuse; }';
