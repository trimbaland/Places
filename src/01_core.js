
'use strict';
// ===================== 01 CORE =====================
const PI = Math.PI, TAU = PI * 2, DEG = PI / 180;
const clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { let t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const fract = x => x - Math.floor(x);
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let RNG = mulberry32(20270125);
function rnd(a, b) { if (a === undefined) return RNG(); if (b === undefined) return RNG() * a; return a + (b - a) * RNG(); }
function rndi(a, b) { return Math.floor(rnd(a, b + 1)); }
function pick(arr) { return arr[Math.floor(RNG() * arr.length)]; }
function hashI(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function vnoise(x, y, s) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); const a = hashI(ix, iy, s), b = hashI(ix + 1, iy, s), c = hashI(ix, iy + 1, s), d = hashI(ix + 1, iy + 1, s); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; }
function fbm(x, y, o, s) { let t = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { t += a * vnoise(x, y, s + i * 31); n += a; x = x * 2.03 + 1.7; y = y * 2.03 + 9.2; a *= 0.5; } return t / n; }
// periodic value noise (tileable): px,py = integer periods
function pnoise(x, y, px, py, s) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); const x0 = ((ix % px) + px) % px, y0 = ((iy % py) + py) % py, x1 = (x0 + 1) % px, y1 = (y0 + 1) % py; const a = hashI(x0, y0, s), b = hashI(x1, y0, s), c = hashI(x0, y1, s), d = hashI(x1, y1, s); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; }
// u,v in [0,1); fx,fy integer base frequencies
function pfbm(u, v, fx, fy, o, s) { let t = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { t += a * pnoise(u * fx, v * fy, fx, fy, s + i * 17); n += a; fx *= 2; fy *= 2; a *= 0.5; } return t / n; }

// ---------- location ----------
let LAT = -23.2178, LON = -44.7131, TZ = -3;
let SEA_BEARING = 250; // compass bearing of world -Z (sunset direction in late January)

// ---------- coast ----------
function shoreZ(x) { return -24 - 0.0036 * x * x; }
const COAST_X = [], COAST_Z = [];
(function buildCoast() {
  const L = [[-900, -300], [-650, -312], [-420, -345], [-300, -366], [-232, -374], [-192, -362], [-170, -344], [-177, -308], [-188, -262], [-192, -206], [-182, -160], [-163, -118], [-134, -82], [-104, -57]];
  const R = [[104, -57], [130, -76], [157, -105], [178, -148], [191, -200], [198, -256], [199, -306], [192, -342], [214, -366], [258, -375], [330, -362], [480, -337], [700, -312], [900, -300]];
  const P = [];
  for (const p of L) P.push(p);
  for (let x = -82; x <= 82.01; x += 82 / 12) P.push([x, shoreZ(x)]);
  for (const p of R) P.push(p);
  P.push([900, 1200], [-900, 1200]);
  for (const p of P) { COAST_X.push(p[0]); COAST_Z.push(p[1]); }
})();
function coastSDFull(x, z) {
  let dmin = 1e12, inside = false; const n = COAST_X.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const ax = COAST_X[j], az = COAST_Z[j], bx = COAST_X[i], bz = COAST_Z[i];
    if (((az > z) !== (bz > z)) && (x < (bx - ax) * (z - az) / (bz - az) + ax)) inside = !inside;
    const ex = bx - ax, ez = bz - az, wx = x - ax, wz = z - az; let t = (wx * ex + wz * ez) / (ex * ex + ez * ez); t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = wx - ex * t, dz = wz - ez * t, d = dx * dx + dz * dz; if (d < dmin) dmin = d;
  }
  const d = Math.sqrt(dmin); return inside ? d : -d;
}
function coastS(x, z) {
  if (x > -70 && x < 70 && z > -80 && z < 160) { const k = 2 * 0.0036 * x; return (z - shoreZ(x)) / Math.sqrt(1 + k * k); }
  return coastSDFull(x, z);
}
const ISLANDS = [{ x: -430, z: -930, r: 120, h: 58 }, { x: 640, z: -1380, r: 180, h: 92 }, { x: -980, z: -1750, r: 230, h: 75 }, { x: 260, z: -2100, r: 110, h: 40 }];
const VILLAGE = { x: 0, z: 53, y: 2.05 };
// path from the bar's back steps to the village courtyard
function pathX(z) { return 3.7 - 3.2 * sstep(8, 40, z) + 1.1 * Math.sin(z * 0.11) * sstep(8, 16, z) * (1 - sstep(34, 42, z)); }

function beachProfile(s, x, z) {
  return 1.3 * (1 - Math.exp(-s / 13)) + 0.012 * Math.max(0, s - 10) + 0.12 * (vnoise(x * 0.09, z * 0.09, 7) - 0.5) * sstep(14, 26, s) * (1 - sstep(30, 40, s));
}
function rawTerrain(x, z) {
  const s = coastS(x, z), ax = Math.abs(x);
  const wb = (1 - sstep(58, 96, ax)) * sstep(-95, -58, z);
  let hb = 0, hr = 0;
  if (s >= 0) {
    if (wb > 0) hb = beachProfile(s, x, z);
    if (wb < 1) { const n = fbm(x * 0.008, z * 0.008, 4, 11); hr = 0.7 + 2.6 * sstep(0, 7, s) + (28 + 75 * n) * sstep(4, 170, s) + 3 * (fbm(x * 0.05, z * 0.05, 3, 5) - 0.5) * sstep(2, 10, s); }
  } else {
    hb = -12 * (1 - Math.exp(s * 0.0048));
    hr = Math.max(-24, -1.4 + s * 0.16);
  }
  let h = lerp(hr, hb, wb);
  if (s > 0) {
    const hz = sstep(66, 250, z); if (hz > 0) h += hz * (45 + 65 * fbm(x * 0.0045 + 3.1, z * 0.0045, 4, 3)) * sstep(0, 30, s);
    h += 0.6 * (vnoise(x * 0.04, z * 0.04, 9) - 0.5) * sstep(32, 60, s) * wb;
  }
  const dvx = x - VILLAGE.x, dvz = z - VILLAGE.z, dv = Math.sqrt(dvx * dvx + dvz * dvz);
  if (dv < 30) h = lerp(h, VILLAGE.y, 1 - sstep(16, 28, dv));
  if (z > 6 && z < 46) { const dp = Math.abs(x - pathX(z)); if (dp < 4) { const pz = lerp(1.42, VILLAGE.y, sstep(6, 42, z)); h = lerp(h, pz, (1 - sstep(1.2, 4, dp)) * 0.85); } }
  if (s < -200) for (const I of ISLANDS) {
    const dx = x - I.x, dz = z - I.z; let dd = Math.sqrt(dx * dx + dz * dz) / I.r;
    if (dd < 1.6) { dd *= 1 + 0.35 * (fbm(x * 0.012, z * 0.012, 3, 21) - 0.5); const ih = -14 + (I.h + 14) * Math.pow(clamp(1 - dd / 1.3, 0, 1), 1.5); if (ih > h) h = ih; }
  }
  return h;
}
// height cache over the explorable site (0.6 m grid, matches the terrain mesh vertices)
const HC = { x0: -90, z0: -66, step: 0.75, nx: 241, nz: 201, h: null };   // v84: 0.75 m (was 0.6; headset budget)
function buildHeightCache() {
  HC.h = new Float32Array(HC.nx * HC.nz);
  for (let j = 0; j < HC.nz; j++) { const z = HC.z0 + j * HC.step; for (let i = 0; i < HC.nx; i++) HC.h[j * HC.nx + i] = rawTerrain(HC.x0 + i * HC.step, z); }
}
function terrainH(x, z) {
  if (HC.h) {
    const fx = (x - HC.x0) / HC.step, fz = (z - HC.z0) / HC.step;
    if (fx >= 0 && fz >= 0 && fx < HC.nx - 1 && fz < HC.nz - 1) {
      const i = fx | 0, j = fz | 0, tx = fx - i, tz = fz - j, k = j * HC.nx + i, H = HC.h;
      // match the mesh triangulation (diagonal from (i,j+1) to (i+1,j))
      if (tx + tz <= 1) return H[k] + (H[k + 1] - H[k]) * tx + (H[k + HC.nx] - H[k]) * tz;
      const h11 = H[k + HC.nx + 1]; return h11 + (H[k + HC.nx] - h11) * (1 - tx) + (H[k + 1] - h11) * (1 - tz);
    }
  }
  return rawTerrain(x, z);
}

// ---------- bar layout ----------
const BAR = { x0: -4.5, x1: 4.5, z0: -4.0, z1: 6.0, vz: 0.0 };
let FLOOR_Y = 1.62;
const STEPS = { x0: -1.5, x1: 1.5, n: 3, tread: 0.32, rise: 0.17, zEnd: -4.96 };
const BSTEPS = { x0: 3.0, x1: 4.4, n: 2, tread: 0.3, rise: 0.12, zEnd: 6.6 };
function computeBarLevels() {
  // the veranda floor sits ~50 cm above the sand at its front edge
  FLOOR_Y = Math.round((terrainH(0, -4.2) + 0.5) * 100) / 100;
  const gF = terrainH(0, BAR.z0 - 2 * STEPS.tread - 0.15);
  STEPS.n = 3; STEPS.rise = (FLOOR_Y - gF) / STEPS.n; STEPS.zEnd = BAR.z0 - (STEPS.n - 1) * STEPS.tread;
  const gB = terrainH(3.7, BAR.z1 + 0.7);
  BSTEPS.n = Math.max(2, Math.round((FLOOR_Y - gB) / 0.17)); BSTEPS.rise = (FLOOR_Y - gB) / BSTEPS.n; BSTEPS.zEnd = BAR.z1 + (BSTEPS.n - 1) * BSTEPS.tread;
}
function inDeck(x, z) { return x >= BAR.x0 && x <= BAR.x1 && z >= BAR.z0 && z <= BAR.z1; }
// walking surface: deck, steps or ground
function surfaceY(x, z) { return LOC.surfaceY(x, z); }
function paratySurfaceY(x, z) {
  if (inDeck(x, z)) return FLOOR_Y;
  if (x >= STEPS.x0 && x <= STEPS.x1 && z < BAR.z0 && z >= BAR.z0 - (STEPS.n - 1) * STEPS.tread) {
    const k = Math.min(STEPS.n - 1, Math.floor((BAR.z0 - z) / STEPS.tread) + 1); return Math.max(FLOOR_Y - k * STEPS.rise, terrainH(x, z));
  }
  if (x >= BSTEPS.x0 && x <= BSTEPS.x1 && z > BAR.z1 && z <= BAR.z1 + (BSTEPS.n - 1) * BSTEPS.tread) {
    const k = Math.min(BSTEPS.n - 1, Math.floor((z - BAR.z1) / BSTEPS.tread) + 1); return Math.max(FLOOR_Y - k * BSTEPS.rise, terrainH(x, z));
  }
  return terrainH(x, z);
}
function isMobileUA() { return /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 820); }
const IS_MOBILE = isMobileUA();
const QA = /[?&]qa\b/.test(location.search);
const STAGE_TIMES = [];
// yield to the browser between loading steps. Inside a headset session the page's own requestAnimationFrame is paused
// (the session drives frames), so awaiting it there stalled place switching for minutes or for good: use a timeout.
function yieldFrame() { if (typeof XR !== 'undefined' && XR.on) return new Promise(r => setTimeout(r, 0)); return new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); }

// ---------- places ----------
const LOCS = {}; let LOC = null;
// a place's full definition replaces its manifest stub, but keeps the picker's fields from build.py (collection, thumbnail)
function defineLoc(d) { const o = LOCS[d.id]; if (o && o.stub) for (const k of ['group', 'draft']) if (d[k] === undefined && o[k] !== undefined) d[k] = o[k]; LOCS[d.id] = d; }

