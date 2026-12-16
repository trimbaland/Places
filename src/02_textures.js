// ===================== 02 TEXTURES =====================
let MAXANISO = 4;
const TEX = {};
function dtex(data, w, h, o) {
  o = o || {};
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = o.nomip ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = !o.nomip;
  t.anisotropy = Math.min(o.aniso || 4, MAXANISO);
  if (o.srgb) t.encoding = THREE.sRGBEncoding;
  t.needsUpdate = true; return t;
}
// height field (Float32Array) -> tangent-space normal map
function normalTex(hf, w, h, k) {
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const ym = ((y - 1 + h) % h) * w, yp = ((y + 1) % h) * w, yc = y * w;
    for (let x = 0; x < w; x++) {
      const xm = (x - 1 + w) % w, xp = (x + 1) % w;
      const dx = (hf[yc + xp] - hf[yc + xm]) * k, dy = (hf[yp + x] - hf[ym + x]) * k;
      const l = 1 / Math.sqrt(dx * dx + dy * dy + 1), i = (yc + x) * 4;
      out[i] = (-dx * l * 0.5 + 0.5) * 255; out[i + 1] = (-dy * l * 0.5 + 0.5) * 255; out[i + 2] = (l * 0.5 + 0.5) * 255; out[i + 3] = 255;
    }
  }
  return dtex(out, w, h);
}
// v67 (from ChatGPT's graphics lab): a roughness map with one value everywhere (most photo tiles pass a constant F(v)) is a single texel,
// same quantisation, same sampler settings: 1.4 MB of GPU memory saved per 512 px map, and no mip chain to build at load
function roughTex(rf, w, h) { const n = w * h, v0 = (clamp(rf[0], 0, 1) * 255) | 0; let same = true; for (let i = 1; i < n; i++) if (((clamp(rf[i], 0, 1) * 255) | 0) !== v0) { same = false; break; }
  if (same) { const t = dtex(new Uint8Array([255, v0, 0, 255]), 1, 1); (t.userData = t.userData || {}).mean = v0 / 255; return t; }
  // v84: the mean is kept for the headset, which reads it instead of the map (patchStd, uRMean)
  const out = new Uint8Array(w * h * 4); let sum = 0; for (let i = 0; i < w * h; i++) { const v = clamp(rf[i], 0, 1) * 255; sum += v; out[i * 4] = 255; out[i * 4 + 1] = v; out[i * 4 + 2] = 0; out[i * 4 + 3] = 255; } const t = dtex(out, w, h); (t.userData = t.userData || {}).mean = sum / (w * h * 255); return t; }
function hex3(h) { return [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255]; }
function mix3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function put(c, i, r, g, b, a) { c[i] = clamp(r, 0, 1) * 255; c[i + 1] = clamp(g, 0, 1) * 255; c[i + 2] = clamp(b, 0, 1) * 255; c[i + 3] = a === undefined ? 255 : clamp(a, 0, 1) * 255; }
function texSet(name, col, hf, rf, w, h, k) { TEX[name] = { map: dtex(col, w, h, { srgb: true }), normal: normalTex(hf, w, h, k), rough: roughTex(rf, w, h) }; }

// ---- weathered timber (1 m tile, grain along u) ----
function genWood() {
  const W = 512, H = 512, col = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
  const silver = hex3(0xa39d92), light = hex3(0xc4beb2), dark = hex3(0x6f6a62), brown = hex3(0x8a6d50);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const warp = pfbm(u, v, 3, 6, 3, 1);
    const g = 0.5 + 0.5 * Math.sin((v * 64 + warp * 7 + pfbm(u, v, 2, 24, 2, 2) * 2) * TAU);
    const fine = pnoise(u * 64, v * 512, 64, 512, 3);
    const crack = sstep(0.8, 0.9, pnoise(u * 6, v * 120, 6, 120, 4)) * sstep(0.45, 0.7, pfbm(u, v, 8, 8, 2, 5));
    const patch = sstep(0.55, 0.75, pfbm(u, v, 3, 3, 3, 6));
    let c = mix3(silver, light, g * 0.55 + fine * 0.3);
    c = mix3(c, brown, patch * 0.55);
    c = mix3(c, dark, crack * 0.85 + (1 - g) * 0.12);
    put(col, i * 4, c[0], c[1], c[2]);
    hf[i] = g * 0.5 + fine * 0.3 - crack * 1.6;
    rf[i] = 0.78 + 0.15 * fine - patch * 0.08;
  }
  texSet('wood', col, hf, rf, W, H, 2.2);
}
// ---- oiled hardwood for furniture (1 m tile, grain along u) ----
function genWoodFine() {
  const W = 512, H = 512, col = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
  const light = hex3(0xc79d6e), mid = hex3(0xa67850), dark = hex3(0x6a4529);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const warp = pfbm(u, v, 2, 4, 3, 21) * 1.6 + pfbm(u, v, 1, 8, 2, 22) * 0.4;
    const rr = v * 26 + warp * 2.2 + Math.sin(u * TAU * 2 + v * 3) * 0.15, d = rr - Math.floor(rr);
    const late = sstep(0.68, 0.9, d) * (1 - sstep(0.93, 1.0, d));
    const pore = sstep(0.8, 0.9, pnoise(u * 128, v * 768, 128, 768, 23));
    const tone = pfbm(u, v, 3, 3, 3, 24);
    let c = mix3(light, mid, tone * 0.55 + late * 0.3); c = mix3(c, dark, late * 0.28 + pore * 0.3);
    put(col, i * 4, c[0], c[1], c[2]); hf[i] = -late * 0.5 - pore * 0.7 + tone * 0.2; rf[i] = 0.48 + 0.15 * tone + pore * 0.2;
  }
  texSet('woodFine', col, hf, rf, W, H, 1.4);
}
// ---- deck planks (1.2 m tile, planks run along u, 8 across v) ----
function genDeck() {
  const W = 512, H = 512, col = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
  const silver = hex3(0x9c968b), light = hex3(0xc9c2b4), dark = hex3(0x5c574f), warm = hex3(0x907257);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const pv = v * 8, p = Math.floor(pv), fv = pv - p;
    const joint = hashI(p, 7, 1), ju = fract(u - joint);
    const seg = ju < 0.5 ? 0 : 1;
    const tone = hashI(p, seg, 2);
    const g = 0.5 + 0.5 * Math.sin((v * 8 * 9 + pfbm(u, v, 3, 8, 3, 3 + p) * 5) * TAU);
    const fine = pnoise(u * 96, v * 512, 96, 512, 4);
    const gap = 1 - sstep(0.0, 0.035, fv) * sstep(1.0, 0.965, fv);
    const jointGap = 1 - sstep(0, 0.006, Math.min(ju, 1 - ju)) * sstep(0, 0.006, Math.abs(ju - 0.5));
    const nail = (Math.abs(fract(u * 2 + 0.25) - 0.5) < 0.006 && Math.abs(fv - 0.25) < 0.035) || (Math.abs(fract(u * 2 + 0.25) - 0.5) < 0.006 && Math.abs(fv - 0.75) < 0.035);
    const wornPath = pfbm(u, v, 2, 2, 2, 9);
    let c = mix3(silver, light, g * 0.45 + fine * 0.3 + (tone - 0.5) * 0.3);
    c = mix3(c, warm, sstep(0.6, 0.9, tone) * 0.4 + wornPath * 0.1);
    const d = Math.max(gap, jointGap);
    c = mix3(c, dark, d * 0.9);
    if (nail) c = mix3(c, hex3(0x4a3b30), 0.8);
    put(col, i * 4, c[0], c[1], c[2]);
    hf[i] = g * 0.35 + fine * 0.3 - d * 2.0 - (nail ? 0.3 : 0);
    rf[i] = 0.74 + fine * 0.15 + d * 0.1;
  }
  texSet('deck', col, hf, rf, W, H, 2.5);
}
// ---- turquoise paint, chipped (1 m tile, vertical boards 0.125 m) ----
function genPaint(name, paintHex, seed, wearAmt) {
  const wa = wearAmt === undefined ? 1 : wearAmt, sh = (1 - wa) * 0.3;
  const W = 512, H = 512, col = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
  const paint = hex3(paintHex), faded = mix3(hex3(paintHex), [0.86, 0.9, 0.86], 0.35), woodc = hex3(0x9a9488), woodd = hex3(0x6b655c);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const pu = u * 8, b = Math.floor(pu), fu = pu - b;
    const edge = Math.min(fu, 1 - fu);
    const seam = 1 - sstep(0.0, 0.03, edge);
    const n = pfbm(u, v, 6, 6, 4, seed + b);
    const wear = n + sstep(0.12, 0.0, edge) * 0.35 + sstep(0.14, 0.0, v) * 0.25 + sstep(0.9, 1.0, v) * 0.2;
    const chip = sstep(0.66 + sh, 0.70 + sh, wear);
    const rim = sstep(0.6 + sh, 0.66 + sh, wear) * (1 - chip);
    const g = 0.5 + 0.5 * Math.sin((u * 8 * 3 + v * 2 + pfbm(u, v, 4, 16, 2, 8) * 3) * TAU);
    const sun = pfbm(u, v, 2, 3, 3, seed + 40);
    let pc = mix3(paint, faded, sun * 0.6 + (hashI(b, 3, seed) - 0.5) * 0.2);
    pc = mix3(pc, [pc[0] * 0.75, pc[1] * 0.75, pc[2] * 0.75], rim * 0.6);
    let wc = mix3(woodd, woodc, g);
    let c = mix3(pc, wc, chip);
    c = mix3(c, hex3(0x3c3a35), seam * 0.8);
    put(col, i * 4, c[0], c[1], c[2]);
    hf[i] = (1 - chip) * 0.6 + g * 0.15 * chip - seam * 2;
    rf[i] = chip > 0.5 ? 0.85 : 0.5 + sun * 0.2;
  }
  texSet(name, col, hf, rf, W, H, 3);
}
// ---- terracotta barrel tiles (1.28 m tile: 8 columns x 4 courses) ----
function genTiles() {
  const W = 512, H = 512, col = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
  const pal = [0xb5532d, 0xa8472a, 0xc26a3d, 0x9a4a2c, 0xb85e36, 0x8e3f26].map(hex3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const cu = u * 8, c = Math.floor(cu), fu = cu - c;
    const course = Math.floor(v * 4 + (c % 2) * 0.5), fv = fract(v * 4 + (c % 2) * 0.5);
    const prof = Math.sqrt(Math.max(0, 1 - (2 * fu - 1) * (2 * fu - 1)));
    const cap = c % 2 === 0;
    const hgt = cap ? 0.55 + 0.45 * prof : 0.35 - 0.25 * prof;
    const lip = sstep(0.82, 0.98, fv);
    const tid = hashI(c, course, 3);
    let base = pal[Math.floor(tid * pal.length)];
    const n = pfbm(u, v, 8, 8, 4, 5);
    let cc = mix3(base, [base[0] * 0.7, base[1] * 0.65, base[2] * 0.6], n * 0.6);
    const lich = sstep(0.72, 0.8, pfbm(u, v, 16, 16, 3, 7)) * (0.5 + 0.5 * tid);
    cc = mix3(cc, hex3(0x8f8a70), lich * 0.6);
    const grime = sstep(0.5, 1.0, fv) * 0.15 + (cap ? 0 : 0.18) + sstep(0.7, 0.3, prof) * 0.1;
    cc = mix3(cc, [0.22, 0.13, 0.09], grime);
    cc = mix3(cc, [0.16, 0.09, 0.06], lip * 0.55);
    put(col, i * 4, cc[0], cc[1], cc[2]);
    hf[i] = hgt * 2.2 + (1 - fv) * 0.35 - lip * 0.6 + n * 0.12;
    rf[i] = 0.72 + n * 0.2 - lich * 0.05;
  }
  texSet('tiles', col, hf, rf, W, H, 5);
}
// ---- sand (2 m tile) ----
function genSand() {
  const W = 512, H = 512, col = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
  const a = hex3(0xd6c096), b = hex3(0xc4aa7c), spk = hex3(0x9b8a6c), shell = hex3(0xf6efe0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const g = pnoise(u * 256, v * 256, 256, 256, 1), g2 = pnoise(u * 128, v * 128, 128, 128, 2);
    const rip = 0.5 + 0.5 * Math.sin((v * 9 + pfbm(u, v, 3, 3, 3, 3) * 2.5) * TAU);
    const lg = pfbm(u, v, 4, 4, 3, 4);
    let c = mix3(a, b, lg * 0.7 + g2 * 0.3);
    const s1 = hashI(x, y, 9);
    if (s1 > 0.985) c = mix3(c, spk, 0.6); else if (s1 < 0.01) c = mix3(c, shell, 0.7);
    put(col, i * 4, c[0], c[1], c[2]);
    hf[i] = rip * 0.9 * (0.6 + 0.4 * lg) + g * 0.45 + g2 * 0.25;
    rf[i] = 0.92 - g * 0.06;
  }
  texSet('sand', col, hf, rf, W, H, 1.6);
}
// ---- ground cover / grass / forest floor (3 m tile) ----
function genGround() {
  const W = 512, H = 512, col = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
  const g1 = hex3(0x5f7a33), g2 = hex3(0x43602a), dry = hex3(0x9a8a5a), soil = hex3(0x6e5a3e);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const blades = pnoise(u * 200, v * 60, 200, 60, 3) * 0.6 + pnoise(u * 60, v * 200, 60, 200, 4) * 0.4;
    const p = pfbm(u, v, 4, 4, 4, 5), d = pfbm(u, v, 6, 6, 3, 6);
    let c = mix3(g2, g1, blades);
    c = mix3(c, dry, sstep(0.55, 0.75, p) * 0.7);
    c = mix3(c, soil, sstep(0.62, 0.8, d) * 0.6);
    put(col, i * 4, c[0], c[1], c[2]);
    hf[i] = blades * 0.8 + p * 0.3; rf[i] = 0.9;
  }
  texSet('ground', col, hf, rf, W, H, 2.5);
}
// ---- rock (5 m tile) ----
function genRock() {
  const W = 256, H = 256, col = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
  const r1 = hex3(0x7b7368), r2 = hex3(0x55504a), r3 = hex3(0x9a8f80);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const n = pfbm(u, v, 4, 4, 5, 2), cr = Math.abs(pfbm(u, v, 3, 6, 3, 3) - 0.5);
    let c = mix3(r2, r1, n); c = mix3(c, r3, sstep(0.6, 0.8, n) * 0.5); c = mix3(c, hex3(0x2f2b27), sstep(0.03, 0.0, cr) * 0.8);
    put(col, i * 4, c[0], c[1], c[2]); hf[i] = n * 2 - sstep(0.03, 0.0, cr); rf[i] = 0.8 + n * 0.1;
  }
  texSet('rock', col, hf, rf, W, H, 3);
}
// ---- whitewashed stucco (2 m tile, tinted by vertex colour) ----
function genStucco() {
  const W = 512, H = 512, col = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const n = pfbm(u, v, 6, 6, 5, 3), t = pnoise(u * 20, v * 6, 20, 6, 4), m = pfbm(u, v, 3, 3, 3, 8);
    const l = 0.84 - n * 0.08 - sstep(0.6, 0.85, m) * 0.07;
    put(col, i * 4, l, l * 0.99, l * 0.96);
    hf[i] = n * 1.2 + t * 0.4; rf[i] = 0.88;
  }
  texSet('stucco', col, hf, rf, W, H, 2);
}
// ---- painted door + louvred shutter atlas (u<0.5 door, u>=0.5 shutter) ----
function genShutter(name, hexc, seed, wear) {   // wear (default 1): how much paint has chipped off; v49 Paris's lacquered doors use 0.12
  const W = 512, H = 512, col = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
  const paint = hex3(hexc), wood = hex3(0x8c857a);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    let h = 0.5, groove = 0;
    if (u < 0.5) {
      const du = u * 2; const fr = Math.min(du, 1 - du, v, 1 - v);
      const inPanel = (fr > 0.12) && !(v > 0.46 && v < 0.54);
      const pb = Math.min(fr - 0.12, Math.abs(v - 0.5) - 0.04);
      groove = inPanel ? (pb < 0.015 ? 1 : 0) : 0; h = inPanel ? 0.3 : 0.7;
      const plank = fract(du * 5); if (inPanel && Math.min(plank, 1 - plank) < 0.02) groove = Math.max(groove, 0.6);
    } else {
      const du = (u - 0.5) * 2; const fr = Math.min(du, 1 - du, v, 1 - v);
      if (fr < 0.1) h = 0.8; else { const l = fract(v * 18); h = 0.25 + 0.5 * l; groove = l > 0.92 ? 1 : 0; }
    }
    const n = pfbm(u, v, 8, 8, 4, seed);
    const csh = (1 - (wear === undefined ? 1 : wear)) * 0.24, chip = sstep(0.7 + csh, 0.74 + csh, n + groove * 0.08 + (v < 0.06 ? 0.15 : 0));
    const fade = pfbm(u, v, 2, 2, 2, seed + 3);
    let c = mix3(paint, mix3(paint, [0.95, 0.95, 0.92], 0.35), fade * 0.7);
    c = mix3(c, [c[0] * 0.55, c[1] * 0.55, c[2] * 0.55], groove * 0.7);
    c = mix3(c, wood, chip);
    put(col, i * 4, c[0], c[1], c[2]);
    hf[i] = h * 3 - groove * 1.5 + (1 - chip) * 0.3; rf[i] = chip ? 0.85 : 0.55;
  }
  texSet(name, col, hf, rf, W, H, 3);
}
// ---- rattan weave (0.25 m tile) ----
function genRattan() {
  const W = 256, H = 256, col = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
  const a = hex3(0xd2ad72), b = hex3(0x9c7442), d = hex3(0x4a3420);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const cu = u * 16, cv = v * 16, iu = Math.floor(cu), iv = Math.floor(cv), fu = cu - iu, fv = cv - iv;
    const over = (iu + iv) % 2 === 0;
    const sh = over ? Math.sin(fu * PI) : Math.sin(fv * PI);
    const gap = (Math.min(fu, 1 - fu) < 0.06 && !over) || (Math.min(fv, 1 - fv) < 0.06 && over);
    const n = pnoise(u * 64, v * 64, 64, 64, 2);
    let c = mix3(b, a, sh * 0.8 + n * 0.2); if (gap) c = d;
    put(col, i * 4, c[0], c[1], c[2]); hf[i] = gap ? 0 : sh; rf[i] = 0.6 + n * 0.2;
  }
  texSet('rattan', col, hf, rf, W, H, 4);
}
// ---- fabric: stripes (hammock) and plain weave (cushions, tinted) ----
function genFabric() {
  const W = 256, H = 256;
  const cs = new Uint8Array(W * H * 4), cp = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
  const stripes = [0xd8452c, 0xf0a030, 0xf3d54a, 0x2f9e98, 0xf2ece0, 0x3a6fb0, 0xf0a030, 0xd8452c].map(hex3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const weave = (Math.sin(u * 256 * PI) * Math.sin(v * 256 * PI)) * 0.5 + 0.5;
    const n = pfbm(u, v, 4, 4, 3, 4);
    const st = stripes[Math.floor(v * 8) % 8];
    let c = mix3(st, [0.93, 0.9, 0.84], 0.25 + n * 0.2); c = mix3(c, [c[0] * 0.8, c[1] * 0.8, c[2] * 0.8], weave * 0.3);
    put(cs, i * 4, c[0], c[1], c[2]);
    const l = 0.92 - weave * 0.12 - n * 0.06; put(cp, i * 4, l, l, l);
    hf[i] = weave; rf[i] = 0.92;
  }
  TEX.stripes = { map: dtex(cs, W, H, { srgb: true }), normal: normalTex(hf, W, H, 0.8), rough: roughTex(rf, W, H) };
  TEX.cloth = { map: dtex(cp, W, H, { srgb: true }), normal: TEX.stripes.normal, rough: TEX.stripes.rough };
}
// ---- palm bark (u around 1 m, v along 1 m) ----
function genBark() {
  const W = 256, H = 256, col = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
  const a = hex3(0x8f877a), b = hex3(0x6a6157), d = hex3(0x3e3832);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const rv = v * 10 + pfbm(u, v, 4, 2, 2, 3) * 0.6, rf2 = fract(rv);
    const ring = sstep(0.0, 0.12, rf2) * sstep(1.0, 0.75, rf2);
    const fis = sstep(0.75, 0.85, pnoise(u * 24, v * 4, 24, 4, 5));
    const n = pfbm(u, v, 6, 6, 3, 6);
    let c = mix3(b, a, ring * 0.7 + n * 0.3); c = mix3(c, d, (1 - ring) * 0.5 + fis * 0.5);
    put(col, i * 4, c[0], c[1], c[2]); hf[i] = ring * 1.5 - fis * 0.8 + n * 0.3; rf[i] = 0.9;
  }
  texSet('bark', col, hf, rf, W, H, 3);
}
// ---- alpha cards: palm frond, banana leaf, foliage clusters ----
function genFrond() {
  const W = 512, H = 128, c = new Uint8Array(W * H * 4);
  const leafA = hex3(0x4f7d2c), leafB = hex3(0x86a33c), brown = hex3(0x9c7c45), rach = hex3(0xb4a564);
  for (let k = 0; k < 2; k++) for (let n = 0; n < 76; n++) {
    const u0 = 0.04 + n / 76 * 0.92; if (hashI(n, k, 4) < 0.05) continue;
    const env = Math.sin(PI * Math.min(1, u0 * 1.05)) * 0.92 + 0.08;
    const len = 0.46 * env, ang = 0.42 + 0.1 * hashI(n, k, 5);
    const x0 = u0 * W, y0 = H / 2, dx = Math.cos(ang) * len * W * 0.3, dy = (k ? 1 : -1) * len * H;
    const steps = 60, tint = hashI(n, k, 6);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, px = x0 + dx * t, py = y0 + dy * t + (k ? 1 : -1) * Math.sin(t * PI) * 2;
      const wd = Math.max(0.6, 2.2 * Math.sin(PI * Math.min(1, t * 1.15 + 0.08)));
      const tip = t > 0.85 && tint > 0.7;
      const cc = tip ? brown : mix3(leafA, leafB, t * 0.5 + tint * 0.4);
      for (let oy = -3; oy <= 3; oy++) for (let ox = -2; ox <= 2; ox++) {
        const xx = Math.round(px + ox), yy = Math.round(py + oy); if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const d = Math.abs(oy) - wd; if (d > 0.5) continue;
        const i = (yy * W + xx) * 4, al = clamp(0.5 - d, 0, 1); if (al * 255 > c[i + 3] || c[i + 3] === 0) { const sh = 0.85 + 0.15 * (1 - Math.abs(oy) / (wd + 1)); put(c, i, cc[0] * sh, cc[1] * sh, cc[2] * sh, Math.max(al, c[i + 3] / 255)); }
      }
    }
  }
  for (let x = 0; x < W; x++) for (let oy = -2; oy <= 2; oy++) { const yy = H / 2 + oy, i = (yy * W + x) * 4; put(c, i, rach[0], rach[1], rach[2], 1); }
  TEX.frond = dtex(c, W, H, { srgb: true });
}
function genBanana() {
  const W = 256, H = 512, c = new Uint8Array(W * H * 4);
  const a = hex3(0x5f9a34), b = hex3(0x7cb342), mid = hex3(0xc9d27a), dry = hex3(0x9b7b40);
  const tears = []; for (let k = 0; k < 9; k++) tears.push({ v: rnd(0.15, 0.9), side: rnd() < 0.5 ? -1 : 1, depth: rnd(0.3, 0.95) });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = (y * W + x) * 4;
    const hw = 0.47 * Math.pow(Math.sin(PI * clamp(v * 0.97 + 0.02, 0, 1)), 0.45);
    const du = u - 0.5, ad = Math.abs(du); if (ad > hw) continue;
    const e = ad / hw;
    let torn = false; for (const t of tears) { if (Math.sign(du) !== t.side) continue; const vv = t.v + e * 0.06; if (Math.abs(v - vv) < 0.004 && e > 1 - t.depth) torn = true; }
    if (torn) continue;
    const vein = 0.5 + 0.5 * Math.sin((v - e * 0.08) * 300);
    let cc = mix3(a, b, 0.4 + 0.3 * vein + 0.2 * vnoise(u * 20, v * 20, 3));
    if (ad < 0.012) cc = mix3(cc, mid, 0.85);
    cc = mix3(cc, dry, sstep(0.88, 1.0, e) * 0.6 * (0.5 + 0.5 * vnoise(v * 30, 1, 5)));
    put(c, i, cc[0], cc[1], cc[2], clamp((hw - ad) * W * 0.6, 0, 1));
  }
  TEX.banana = dtex(c, W, H, { srgb: true });
}
function genFoliage() {
  const W = 512, H = 512, c = new Uint8Array(W * H * 4);
  const pals = [[0x2f5a22, 0x4f8a33, 0x3d6e2a], [0x3a6a26, 0x6a9a38, 0x4c7f2c]];
  for (let half = 0; half < 2; half++) {
    const cx0 = half * 256, n = half ? 70 : 150, pal = pals[half].map(hex3);
    for (let k = 0; k < n; k++) {
      const r = Math.sqrt(rnd()) * 110, a = rnd(TAU), lx = cx0 + 128 + Math.cos(a) * r, ly = 256 + Math.sin(a) * r * 1.9;
      const L = half ? rnd(34, 58) : rnd(16, 26), Wd = L * (half ? 0.42 : 0.38), rot = rnd(TAU), ca = Math.cos(rot), sa = Math.sin(rot);
      const base = pick(pal), sh = 0.55 + 0.45 * (1 - r / 120) + rnd(-0.1, 0.1);
      for (let y = -L; y <= L; y++) for (let x = -L; x <= L; x++) {
        const px = Math.round(lx + x), py = Math.round(ly + y); if (px < cx0 || px >= cx0 + 256 || py < 0 || py >= H) continue;
        const qx = (x * ca + y * sa) / L, qy = (-x * sa + y * ca) / Wd;
        const w = Math.sqrt(Math.max(0, 1 - qx * qx)) * (1 - 0.35 * qx);
        if (Math.abs(qy) > w) continue;
        const i = (py * W + px) * 4; const vein = Math.abs(qy) < 0.08 ? 1.15 : 1;
        const lit = sh * (0.85 + 0.25 * (qy / Math.max(w, 0.01))) * vein;
        put(c, i, base[0] * lit, base[1] * lit, base[2] * lit, 1);
      }
    }
  }
  TEX.foliage = dtex(c, W, H, { srgb: true });
}
// ---- water detail normals (tileable) ----
function genWaterNormal() {
  const W = 256, H = 256, hf = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H;
    let h = 0; h += Math.sin((u * 3 + v * 1) * TAU + pfbm(u, v, 3, 3, 2, 1) * 4) * 0.5; h += Math.sin((u * -2 + v * 4) * TAU + pfbm(u, v, 4, 4, 2, 2) * 3) * 0.35;
    h += pfbm(u, v, 8, 8, 4, 3) * 1.4 + pfbm(u, v, 16, 16, 3, 4) * 0.6;
    hf[y * W + x] = h;
  }
  TEX.waterN = normalTex(hf, W, H, 1.6);
}
// ---- lettering via canvas (no readback) ----
function canvasTex(cv, srgb) { const t = new THREE.CanvasTexture(cv); if (srgb !== false) t.encoding = THREE.sRGBEncoding; t.anisotropy = Math.min(4, MAXANISO); return t; }
const HAND = '"Segoe Print","Bradley Hand","Chalkboard SE","Comic Sans MS",cursive';
function genChalk() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 704; const g = cv.getContext('2d');
  g.fillStyle = '#1e2a26'; g.fillRect(0, 0, 512, 704);
  for (let i = 0; i < 160; i++) { g.strokeStyle = 'rgba(220,230,220,' + rnd(0.02, 0.06) + ')'; g.lineWidth = rnd(8, 30); g.beginPath(); const x = rnd(512), y = rnd(704); g.moveTo(x, y); g.lineTo(x + rnd(-80, 80), y + rnd(-30, 30)); g.stroke(); }
  g.fillStyle = 'rgba(245,245,235,0.92)'; g.textBaseline = 'middle';
  const line = (t, x, y, size, color, align) => { g.save(); g.translate(x, y); g.rotate(rnd(-0.025, 0.025)); g.font = 'bold ' + size + 'px ' + HAND; g.fillStyle = color || 'rgba(245,245,235,0.9)'; g.textAlign = align || 'left'; g.fillText(t, 0, 0); g.restore(); };
  line('Cardápio', 256, 62, 58, 'rgba(250,236,170,0.95)', 'center');
  g.strokeStyle = 'rgba(245,245,235,0.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(130, 104); g.quadraticCurveTo(256, 96, 382, 106); g.stroke();
  const items = [['Caipirinha', '18'], ['Água de coco', '8'], ['Cerveja gelada', '12'], ['Suco de maracujá', '10'], ['Pastel', '9'], ['Pão de queijo', '7'], ['Peixe frito', '42'], ['Camarão', '48']];
  let y = 150; for (const [n, p] of items) { line(n, 36, y, 33); line('R$ ' + p, 478, y, 31, 'rgba(190,240,200,0.9)', 'right'); y += 60; }
  line('Bem-vindos!', 256, 652, 34, 'rgba(250,200,160,0.9)', 'center');
  g.fillStyle = 'rgba(160,220,80,0.85)'; g.beginPath(); g.arc(70, 650, 16, 0, TAU); g.fill(); g.fillStyle = 'rgba(30,42,38,1)'; g.beginPath(); g.arc(70, 650, 9, 0, TAU); g.fill();
  TEX.chalk = canvasTex(cv);
}
function genSign() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#ece0c0'; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(120,100,70,' + rnd(0.03, 0.08) + ')'; g.fillRect(0, rnd(256), 1024, rnd(1, 4)); }
  g.strokeStyle = '#2a8f8a'; g.lineWidth = 14; g.strokeRect(12, 12, 1000, 232);
  g.font = 'bold 132px ' + HAND; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 10; g.strokeStyle = '#6b1d12'; g.strokeText('Bar da Praia', 512, 132); g.fillStyle = '#d2462e'; g.fillText('Bar da Praia', 512, 132);
  const flower = (x, y, s, c) => { g.fillStyle = c; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * TAU / 5) * s, y + Math.sin(k * TAU / 5) * s, s, s * 0.6, k * TAU / 5, 0, TAU); g.fill(); } g.fillStyle = '#f6d24a'; g.beginPath(); g.arc(x, y, s * 0.4, 0, TAU); g.fill(); };
  flower(82, 128, 26, '#e0405a'); flower(942, 128, 26, '#f08a30');
  for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(236,224,192,' + rnd(0.2, 0.7) + ')'; g.fillRect(rnd(1024), rnd(256), rnd(1, 6), rnd(1, 2)); }
  TEX.sign = canvasTex(cv);
}
// hull paint schemes: 6 rows; u along hull, v from keel to gunwale
const BOATS_DEF = [
  { name: 'Estrela do Mar', hull: '#2f6fb3', trim: '#f2c94c', top: '#d8452c', bottom: '#8a2a1f' },
  { name: 'Maria Clara', hull: '#d8452c', trim: '#f2ece0', top: '#2f9e98', bottom: '#2c3e50' },
  { name: 'Sol Nascente', hull: '#f2c94c', trim: '#2f6fb3', top: '#2f8a4a', bottom: '#8a2a1f' },
  { name: 'Boa Sorte', hull: '#2f9e6a', trim: '#f2ece0', top: '#f0a030', bottom: '#2c3e50' },
  { name: 'Lua Cheia', hull: '#3fa7c9', trim: '#d8452c', top: '#f2ece0', bottom: '#8a2a1f' },
  { name: 'Paraty', hull: '#f2ece0', trim: '#2f6fb3', top: '#d8452c', bottom: '#2c3e50' }];
function genBoatAtlas() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 768; const g = cv.getContext('2d');
  BOATS_DEF.forEach((b, r) => {
    const y0 = r * 128;
    g.fillStyle = b.bottom; g.fillRect(0, y0, 1024, 38);
    g.fillStyle = '#f2ece0'; g.fillRect(0, y0 + 38, 1024, 7);
    g.fillStyle = b.hull; g.fillRect(0, y0 + 45, 1024, 58);
    g.fillStyle = b.trim; g.fillRect(0, y0 + 103, 1024, 10);
    g.fillStyle = b.top; g.fillRect(0, y0 + 113, 1024, 15);
    for (let k = 0; k < 7; k++) { g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(0, y0 + 45 + k * 9, 1024, 1); }
    g.font = 'bold 30px ' + HAND; g.textBaseline = 'middle'; g.fillStyle = b.trim === '#f2ece0' ? '#f2ece0' : '#1d2b3a';
    g.textAlign = 'center'; g.fillText(b.name, 250, y0 + 76);
    g.save(); g.translate(774, y0 + 76); g.scale(-1, 1); g.fillText(b.name, 0, 0); g.restore();
    for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(250,245,235,' + rnd(0.15, 0.5) + ')'; g.fillRect(rnd(1024), y0 + rnd(38, 128), rnd(2, 10), rnd(1, 3)); }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(70,50,40,' + rnd(0.1, 0.3) + ')'; g.fillRect(rnd(1024), y0 + rnd(30, 60), rnd(4, 20), rnd(1, 3)); }
  });
  TEX.boats = canvasTex(cv);
}
function genLabels() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
  const L = [['#f4e9c8', '#7a2a1a', 'Cachaça', 'Paraty'], ['#e8d6a0', '#1d3b5a', 'Cachaça', 'Ouro'], ['#2a2420', '#e0b84a', 'Rum', 'Dourado'], ['#c8202a', '#f6f0e0', 'Guaraná', ''], ['#f6f0e0', '#2a7a3a', 'Limão', 'Soda'], ['#1d4f7a', '#f6f0e0', 'Cerveja', '']];
  L.forEach((l, k) => {
    const x = (k % 3) * 170, y = Math.floor(k / 3) * 128; g.fillStyle = l[0]; g.fillRect(x, y, 170, 128); g.strokeStyle = l[1]; g.lineWidth = 4; g.strokeRect(x + 8, y + 10, 154, 108);
    g.fillStyle = l[1]; g.textAlign = 'center'; g.font = 'bold 30px Georgia,serif'; g.fillText(l[2], x + 85, y + 58); g.font = 'italic 22px Georgia,serif'; g.fillText(l[3], x + 85, y + 92);
  });
  TEX.labels = canvasTex(cv);
}
function genVillageSigns() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#2f6fb3'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#f2c94c'; g.fillRect(0, 128, 512, 128);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 58px ' + HAND;
  g.fillStyle = '#f6f0e0'; g.fillText('Pousada Maré', 256, 66); g.fillStyle = '#7a2a1a'; g.fillText('Artesanato', 256, 192);
  for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(240,230,210,' + rnd(0.1, 0.4) + ')'; g.fillRect(rnd(512), rnd(256), rnd(1, 5), 1); }
  TEX.vsigns = canvasTex(cv);
}
function genRadioFace() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d');
  g.fillStyle = '#6b4a2e'; g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#c9b48a'; g.beginPath(); g.ellipse(80, 66, 54, 50, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(80,60,40,0.7)'; g.lineWidth = 2; for (let y = 22; y < 116; y += 6) { g.beginPath(); g.moveTo(26, y); g.lineTo(134, y); g.stroke(); }
  g.fillStyle = '#e9dcb4'; g.fillRect(150, 24, 92, 34); g.fillStyle = '#5a3a20'; for (let x = 156; x < 238; x += 8) g.fillRect(x, 40, 1, 14);
  g.fillStyle = '#b02a20'; g.fillRect(196, 28, 2, 28);
  TEX.radio = canvasTex(cv);
}

