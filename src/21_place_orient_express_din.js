// ===================== 21 PLACE: ORIENT EXPRESS DINING CAR, WINTER 1930 =====================
const OE_HZ0 = { mtn: 0.06, ter: 0.13, leaf: 0.16, imp: 0.16, mid: 0.18, ice: 0.35, stone: 0.2 };
const OE_PHP = 'uniform sampler2D tCliff, tGran, tSnowP; uniform float uPh;\nvec3 phL(vec3 c) { return c * c; }\n';
const OE = { phU: { tCliff: { value: null }, tGran: { value: null }, tSnowP: { value: null }, uPh: { value: 0 } }, hz: Object.fromEntries(Object.entries(OE_HZ0).map(([k, v]) => [k, { value: v }])), stormK: 0, frost: 0, q: 1, ft: 1 / 60, scrollU: { value: 0 }, sparkU: { value: 0 }, glow: { value: 0 }, tw: { value: 0 }, V: 13, s: 0, t: 0, tiles: [], near: [], tunS: 2600, tunK: 0, dayK: 1, bear0: 200, steam: [], mtn: [], snd: null, nj: 0 };
const BAYS = [-7.35, -5.25, -3.15, -1.05, 1.05, 3.15, 5.25, 7.35];
function oeWalk(x, z) { if (Math.abs(x) > 9.25) return false; if (z > -0.4 && z < 0.6) return true; return x > -8.3 && x < -6.4 && z >= 0.6 && z < 1.15; }

// ---------- textures ----------
function genOrientTex() {
  if (!OET.ok) { { const W = 512, H = 512, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, g = pfbm(u, v, 2, 40, 4, 401), f = pfbm(u, v, 6, 6, 3, 402), pore = hashI(x, y, 403) > 0.985 ? 0.7 : 1;
      const c = mix3(hex3(0x3e1209), hex3(0x8a3a1c), clamp(0.3 + 0.5 * g + 0.25 * f, 0, 1)).map(q => q * pore); put(cl, i * 4, c[0], c[1], c[2]); hf[i] = g * 0.3; rf[i] = 0.32 + 0.18 * (1 - g); }
    texSet('mahogT', cl, hf, rf, W, H, 0.5); }
  { const W = 256, H = 256, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, n = pfbm(u, v, 16, 16, 3, 404), fi = hashI(x, y, 405); const c = hex3(0x6e1020).map(q => q * (0.82 + 0.22 * n + 0.08 * fi)); put(cl, i * 4, c[0], c[1], c[2]); hf[i] = n * 0.5 + fi * 0.2; rf[i] = 0.82; }
    texSet('velvetT', cl, hf, rf, W, H, 0.8); }
  { const W = 256, H = 256, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, wv = ((x >> 1) + (y >> 1)) % 2, n = pfbm(u, v, 8, 8, 3, 406); const c = 0.93 - 0.035 * wv - 0.03 * n; put(cl, i * 4, c, c, c * 0.985); hf[i] = wv * 0.4 + n * 0.3; rf[i] = 0.86; }
    texSet('linenT', cl, hf, rf, W, H, 0.6); } }
  { const W = 256, H = 256, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, n = pfbm(u, v, 4, 4, 4, 411), sp = hashI(x, y, 412) > 0.992 ? 1 : 0; const c = mix3(hex3(0xd8e0ea), hex3(0xffffff), n * 0.8 + sp * 0.3); put(cl, i * 4, c[0], c[1], c[2]); hf[i] = n; rf[i] = 0.7 - sp * 0.5; }
    texSet('snowT', cl, hf, rf, W, H, 1.2); }
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }, SER = 'Didot,"Bodoni MT","Playfair Display",Georgia,serif', DECO = '"Futura","Century Gothic","Avenir Next",Arial,sans-serif';
  { const [cv, g] = cvs(512, 512); g.fillStyle = '#5e0c18'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2500; i++) { g.fillStyle = 'rgba(0,0,0,' + Math.random() * 0.08 + ')'; g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
    const motif = (cx, cy, s) => { g.fillStyle = '#c99a3c'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? s * 0.35 : s; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill(); g.fillStyle = '#5e0c18'; g.beginPath(); g.arc(cx, cy, s * 0.22, 0, TAU); g.fill(); };
    for (let y = 64; y < 512; y += 128) for (let x = 64; x < 512; x += 128) { motif(x, y, 22); motif(x + 64 > 512 ? x - 64 : x + 64, y + 64 > 512 ? y - 64 : y + 64, 9); }
    TEX.carpetT = canvasTex(cv); TEX.carpetT.wrapS = TEX.carpetT.wrapT = THREE.RepeatWrapping; }
  { const [cv, g] = cvs(512, 32); g.fillStyle = '#3e0810'; g.fillRect(0, 0, 512, 32); g.fillStyle = '#c99a3c'; g.fillRect(0, 3, 512, 3); g.fillRect(0, 26, 512, 3); for (let x = 0; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 16); g.lineTo(x + 16, 9); g.lineTo(x + 32, 16); g.lineTo(x + 16, 23); g.closePath(); g.fill(); }
    TEX.borderT = canvasTex(cv); TEX.borderT.wrapS = THREE.RepeatWrapping; }
  { const [cv, g] = cvs(256, 256); g.clearRect(0, 0, 256, 256); g.strokeStyle = '#ffffff'; g.lineWidth = 3; for (let k = -256; k < 512; k += 22) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 256, 256); g.stroke(); g.beginPath(); g.moveTo(k + 256, 0); g.lineTo(k, 256); g.stroke(); } TEX.netT = canvasTex(cv); TEX.netT.wrapS = TEX.netT.wrapT = THREE.RepeatWrapping; }
  { const [cv, g] = cvs(256, 256); g.clearRect(0, 0, 256, 256); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(128, 30); g.bezierCurveTo(156, 70, 150, 120, 128, 150); g.bezierCurveTo(106, 120, 100, 70, 128, 30); g.fill();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128, 150); g.bezierCurveTo(128 + s * 20, 100, 128 + s * 80, 90, 128 + s * 70, 135); g.bezierCurveTo(128 + s * 60, 115, 128 + s * 30, 125, 128 + s * 22, 160); g.closePath(); g.fill(); }
    g.fillRect(92, 152, 72, 14); g.beginPath(); g.moveTo(118, 166); g.lineTo(138, 166); g.lineTo(150, 214); g.lineTo(106, 214); g.closePath(); g.fill(); TEX.fleurT = canvasTex(cv); }
  { const [cv, g] = cvs(256, 512); g.fillStyle = '#eee6d6'; g.fillRect(0, 0, 256, 512); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 4; g.strokeRect(10, 10, 236, 492); g.lineWidth = 2;
    for (let k = 0; k < 7; k++) { const y = 60 + k * 64; g.beginPath(); g.moveTo(128, y - 30); g.bezierCurveTo(80, y - 10, 80, y + 20, 128, y + 30); g.bezierCurveTo(176, y + 20, 176, y - 10, 128, y - 30); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 60, y, 22, 9, s * 0.6, 0, TAU); g.stroke(); } }
    for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.25 + ')'; g.fillRect(Math.random() * 256, Math.random() * 512, 2, 2); } TEX.laliqueT = canvasTex(cv); }
  { const [cv, g] = cvs(512, 768); g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, 512, 768); g.strokeStyle = '#a8803a'; g.lineWidth = 6; g.strokeRect(18, 18, 476, 732); g.lineWidth = 2; g.strokeRect(30, 30, 452, 708);
    g.fillStyle = '#2a1c12'; g.textAlign = 'center'; g.font = '600 15px ' + DECO; g.fillText('COMPAGNIE INTERNATIONALE DES WAGONS-LITS', 256, 72); g.font = '600 11px ' + DECO; g.fillText('ET DES GRANDS EXPRESS EUROPÉENS', 256, 92);
    g.fillStyle = '#6a1020'; g.font = 'italic 700 40px ' + SER; g.fillText('Orient-Express', 256, 150); g.fillStyle = '#2a1c12'; g.font = 'italic 20px ' + SER; g.fillText('Dîner du 18 janvier 1930', 256, 186); g.fillStyle = '#a8803a'; g.fillRect(186, 204, 140, 2);
    g.fillStyle = '#2a1c12'; g.font = '22px ' + SER; ['Consommé Célestine', 'Truite de rivière au bleu', 'Noisettes d’agneau Rossini', 'Pommes Lorette · Haricots verts', 'Plateau de fromages', 'Bombe glacée Orient', 'Corbeille de fruits', 'Café'].forEach((t, k) => g.fillText(t, 256, 262 + k * 52));
    g.font = 'italic 18px ' + SER; g.fillText('Prix du repas : 60 francs', 256, 700); TEX.oeMenuT = canvasTex(cv); }
  { const [cv, g] = cvs(512, 128); g.fillStyle = '#6e6a64'; g.fillRect(0, 0, 512, 128); for (let i = 0; i < 6000; i++) { const c = 70 + Math.random() * 90; g.fillStyle = `rgb(${c},${c * 0.97},${c * 0.93})`; g.fillRect(Math.random() * 512, Math.random() * 128, 3, 3); }
    for (let x = 0; x < 512; x += 51) { g.fillStyle = '#3a2c22'; g.fillRect(x + 8, 18, 22, 92); } g.fillStyle = 'rgba(240,244,250,0.55)'; for (let i = 0; i < 1400; i++) g.fillRect(Math.random() * 512, Math.random() * 128, 4, 2); TEX.ballastT = canvasTex(cv); TEX.ballastT.wrapS = TEX.ballastT.wrapT = THREE.RepeatWrapping; if (PH_IMG.ballast && PH_IMG.larch) TEX.ballastT = oeBallastCanvas(); }
}
// ---------- materials ----------
const OE_MTN = `vec3 oeFn = normalize(vON + 0.25 * (vec3(vnP(vOP.xz * 0.02) , 0.0, vnP(vOP.zx * 0.02 + 5.0)) - 0.5)); float oeSl = 1.0 - abs(oeFn.y), oeHt = vOP.y + 1.36, oeNz = vnP(vOP.xz * 0.004) * 0.6 + vnP(vOP.xz * 0.02) * 0.4;
float oeTree = (1.0 - smoothstep(480.0 + 200.0 * oeNz, 620.0 + 200.0 * oeNz, oeHt)) * (1.0 - smoothstep(0.36, 0.5, oeSl)) * smoothstep(0.25, 0.5, vnP(vOP.xz * 0.006 + 3.0));
float oeCl = vnP(vec2(vOP.x * 0.018 + vOP.z * 0.004, vOP.y * 0.004));
float oeRock = smoothstep(0.34 + 0.1 * oeNz, 0.48 + 0.1 * oeNz, oeSl) * (1.0 - 0.55 * smoothstep(0.58, 0.82, oeCl)) * (1.0 - 0.4 * smoothstep(0.55, 0.9, vnP(vOP.xz * 0.03 + 7.0)));
float oeSnow = (1.0 - oeTree) * (1.0 - oeRock);
{ vec3 sn = vec3(0.7, 0.74, 0.8) * (0.9 + 0.12 * vnP(vec2(vOP.x * 0.01, oeHt * 0.02))) * (1.0 - 0.18 * smoothstep(0.6, 0.85, vnP(vec2(vOP.x * 0.03, oeHt * 0.006)))), rk = mix(vec3(0.15, 0.14, 0.135), vec3(0.4, 0.37, 0.34), vnP(vec2(vOP.x * 0.012, oeHt * 0.04)) * 0.6 + vnP(vOP.xz * 0.09 + oeHt * 0.02) * 0.4) * (0.82 + 0.3 * smoothstep(0.4, 0.62, vnP(vOP.xz * 0.15))), fo = mix(vec3(0.012, 0.03, 0.018), vec3(0.6, 0.66, 0.72), 0.05 * vnP(vOP.xz * 0.05));
  if (uPh > 0.5) { vec2 mu = vec2(vOP.x * 0.8 + vOP.z * 0.6, oeHt) / 34.0; vec3 ck = phL(texture2D(tCliff, mu).rgb), gk = phL(texture2D(tGran, mu * 1.7 + 0.3).rgb); rk = mix(rk, mix(ck, gk, smoothstep(0.4, 0.7, oeNz + 0.3)) * 0.85, 0.8); sn *= mix(vec3(1.0), phL(texture2D(tSnowP, vOP.xz / 18.0).rgb) / 0.69, 0.35); }
  vec3 cc = mix(sn, fo, oeTree); cc = mix(cc, rk, oeRock); cc = mix(cc, cc * vec3(1.0, 0.8, 0.72), uGlow * oeSnow * smoothstep(200.0, 900.0, oeHt)); diffuseColor.rgb = cc; }
`;
const OE_TER = `float oeSpark = 0.0; { vec2 q = vec2(vWPos.x + uScroll, vWPos.z); float n1 = vnP(q * 0.35), n2 = vnP(q * 1.9), n3 = vnP(q * 0.05), rip = 0.5 + 0.5 * sin(q.x * 1.3 + q.y * 0.7 + n3 * 8.0);
  vec3 fn = normalize(cross(dFdx(vWPos), dFdy(vWPos))); float sl = 1.0 - abs(fn.y); diffuseColor.rgb *= 0.9 + 0.07 * n1 + 0.05 * n2 + 0.025 * rip;
  float rockT = smoothstep(0.3, 0.5, sl + 0.1 * n1), cr = vnP(q * 0.4); vec3 rk = mix(vec3(0.14, 0.13, 0.125), vec3(0.36, 0.33, 0.3), vnP(vec2(q.x * 0.2, vWPos.y * 0.6)) * 0.7 + n2 * 0.3) * (1.0 - 0.55 * (1.0 - smoothstep(0.0, 0.025, abs(cr - 0.5))));
  if (uPh > 0.5) { float wx = abs(fn.x) / (abs(fn.x) + abs(fn.z) + 0.001); vec3 ck = mix(phL(texture2D(tCliff, vec2(q.x, vWPos.y) * 0.11).rgb), phL(texture2D(tCliff, vec2(vWPos.z, vWPos.y) * 0.11).rgb), wx); vec3 gk = phL(texture2D(tGran, q * 0.14).rgb); rk = mix(ck, gk, smoothstep(0.35, 0.75, vnP(q * 0.04))) * (1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.025, abs(cr - 0.5)))); }
  diffuseColor.rgb = mix(diffuseColor.rgb, rk, rockT * (1.0 - 0.6 * smoothstep(0.62, 0.75, vnP(q * 0.9))));
  if (uPh > 0.5) diffuseColor.rgb *= mix(vec3(1.0), phL(texture2D(tSnowP, q * 0.3).rgb) / 0.69, 0.6 * (1.0 - rockT));
  oeSpark = step(0.992, fract(sin(dot(floor(q * 14.0), vec2(12.9898, 78.233))) * 43758.5453)) * (1.0 - rockT) * (1.0 - smoothstep(8.0, 35.0, length(vWPos - cameraPosition)));
  // v67: snow at a real albedo (it clipped to blank white from inside the carriage), faintly blue, with drifted bands far off
  diffuseColor.rgb *= mix(vec3(0.62, 0.65, 0.7), vec3(1.0), rockT) * (0.93 + 0.1 * vnP(q * 0.012 + 4.0)); }
`;
// v67: wind-carved relief on the snow near the track (sastrugi and ripples), faded out with distance, so the near field is never a blank plane
const OE_TER_N = `{ vec2 q = vec2(vWPos.x + uScroll, vWPos.z); float fd = 1.0 - smoothstep(25.0, 140.0, length(vWPos - cameraPosition));
  float e = 0.08, h0 = vnP(q * 0.7) * 0.6 + vnP(q * 2.6) * 0.25 + 0.15 * sin(q.x * 1.8 + q.y * 0.9 + vnP(q * 0.1) * 6.0), hx = vnP((q + vec2(e, 0.0)) * 0.7) * 0.6 + vnP((q + vec2(e, 0.0)) * 2.6) * 0.25 + 0.15 * sin((q.x + e) * 1.8 + q.y * 0.9 + vnP(q * 0.1) * 6.0),
    hz = vnP((q + vec2(0.0, e)) * 0.7) * 0.6 + vnP((q + vec2(0.0, e)) * 2.6) * 0.25 + 0.15 * sin(q.x * 1.8 + (q.y + e) * 0.9 + vnP(q * 0.1) * 6.0);
  vec3 gw = vec3(-(hx - h0) / e, 0.0, -(hz - h0) / e) * 0.22 * fd; normal = normalize(normal + mat3(viewMatrix) * gw); }
`;
const OE_MTN_EMIT = 'totalEmissiveRadiance += vec3(0.5, 0.28, 0.36) * uTw * oeSnow * smoothstep(350.0, 1100.0, oeHt);';
const OE_VELVET = 'totalEmissiveRadiance += diffuseColor.rgb * pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.5) * 0.3;';
// ---------- motion blur for the scenery passing the windows ----------
// A headset's display shows each frame as a sharp flash, so a tree 8 m from the track at 15 m/s jumped ~1.5° between
// frames and strobed. Each vertex is projected twice, now and one frame of travel later, to get its motion on screen in
// pixels (vMB); the fragment then averages the texture along that motion (more taps the faster it moves) and turns the
// averaged alpha into coverage (alpha-to-coverage with the headset's MSAA), so a fast tree becomes a soft streak and a
// slow one stays crisp, with anti-aliased edges. The ballast scrolls its texture instead, so it is blurred in UV.
const OE_MB = { vertPars: 'uniform vec3 uMB; uniform vec2 uMBRes; varying vec2 vMB;\n',
  afterProject: '{ vec4 mbw = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n mbw = instanceMatrix * mbw;\n#endif\n mbw = modelMatrix * mbw; mbw.xyz += uMB; vec4 mbc = projectionMatrix * viewMatrix * mbw; vMB = (mbc.xy / mbc.w - gl_Position.xy / gl_Position.w) * 0.5 * uMBRes; float mbl = length(vMB); if (mbl > 90.0) vMB *= 90.0 / mbl; }',
  fragPars: 'uniform vec2 uMBRes; varying vec2 vMB;\n',
  mapFrag: `#ifdef USE_MAP
{ float mbL = length(vMB); vec2 mbD = dFdx(vUv) * vMB.x + dFdy(vUv) * vMB.y; float mbN = clamp(floor(mbL / 2.5) + 1.0, 1.0, 8.0); vec4 mbS = vec4(0.0);
  for (int i = 0; i < 8; i++) { if (float(i) >= mbN) break; float k = mbN > 1.0 ? float(i) / (mbN - 1.0) - 0.5 : 0.0; vec4 t = texture2D(map, vUv + mbD * k); mbS += vec4(t.rgb * t.a, t.a); }
  vec4 texelColor = vec4(mbS.rgb / max(mbS.a, 1e-4), mbS.a / mbN); texelColor = mapTexelToLinear(texelColor); diffuseColor *= texelColor;
#ifdef MB_ALPHA
  float mbW = mix(0.06, 0.3, clamp(mbL / 16.0, 0.0, 1.0)); diffuseColor.a = smoothstep(MB_ALPHA - mbW, MB_ALPHA + mbW, diffuseColor.a);
#endif
}
#endif` };
function oeMBMat(m, a) { m.defines = Object.assign(m.defines || {}, { MB_ALPHA: a.toFixed(2) }); m.alphaTest = 0.02; m.alphaToCoverage = true; m.extensions = Object.assign(m.extensions || {}, { derivatives: true }); m.needsUpdate = true; return m; }
function makeOrientMaterials() {
  if (!MATS.brass) stdMat('brass', { color: 0xc8963c, metalness: 0.9, roughness: 0.3, tile: 1 }, { noWet: true }); if (!MATS.iron) stdMat('iron', { color: 0x222426, metalness: 0.5, roughness: 0.5, tile: 1 }, { noWet: true });
  texMat('mahog', 'mahogT', { tile: 1.2, roughness: 0.75 }); texMat('mahogDark', 'mahogT', { tile: 1.2, roughness: 0.8, color: 0x806458 });
  texMat('velvet', 'velvetT', { tile: 0.5 }, { key: 'vel', afterEmissive: OE_VELVET });
  texMat('curtainV', 'velvetT', { tile: 0.5, side: THREE.DoubleSide }, { key: 'cur', vertPars: 'uniform float uTimeX;\n', vertMain: 'transformed.x += sin(uTimeX * 1.3 + position.y * 2.0 + position.x * 0.7) * 0.004 * clamp(2.1 - position.y, 0.0, 1.2);', extraUniforms: { uTimeX: SHU.uTime }, afterEmissive: OE_VELVET });
  texMat('linen', 'linenT', { tile: 0.4, roughness: 1 }, { key: 'lin', trans: 0.25 });
  stdMat('ivory', { color: 0xf1e7d0, roughness: 0.85, side: THREE.DoubleSide, tile: 1 });
  stdMat('porcelainO', { color: 0xfbf8f2, roughness: 0.16, tile: 1 }, { noWet: true }); stdMat('silver', { color: 0xe6e8ea, metalness: 0.8, roughness: 0.24, tile: 1 }, { noWet: true });
  stdMat('goldRim', { color: 0xdcae48, metalness: 1, roughness: 0.25, tile: 1 }, { noWet: true }); stdMat('leather', { color: 0x6a3a1e, roughness: 0.55, tile: 1 }); stdMat('leatherDk', { color: 0x3a2014, roughness: 0.6, tile: 1 });
  const wob = { uTimeX: SHU.uTime };
  stdMat('crystal', { color: 0xf2f8fa, transparent: true, opacity: 0.3, roughness: 0.02, metalness: 0.1, envMapIntensity: 1.8, tile: 1, cast: false }, { noWet: true, key: 'cry', vertPars: 'uniform float uTimeX;\n', vertMain: 'float wb = max(position.y - 0.77, 0.0); transformed.x += sin(uTimeX * 31.0 + position.x * 50.0) * 0.012 * wb; transformed.z += sin(uTimeX * 27.0 + position.z * 50.0) * 0.012 * wb;', extraUniforms: wob });
  stdMat('petalW', { vertexColors: true, roughness: 0.6, tile: 1, cast: false }, { noWet: true, key: 'pet', vertPars: 'uniform float uTimeX;\n', vertMain: 'float wb = max(position.y - 0.8, 0.0); transformed.x += sin(uTimeX * 23.0 + position.x * 40.0) * 0.02 * wb; transformed.z += sin(uTimeX * 19.0 + position.z * 40.0) * 0.02 * wb;', extraUniforms: wob });
  stdMat('shadeM', { color: 0xf2e4c4, emissive: col(0xffc070), emissiveIntensity: 0.65, side: THREE.DoubleSide, roughness: 0.8, tile: 1, cast: false }, { noWet: true });
  stdMat('decoGlass', { color: 0xfff0d8, emissive: col(0xffb860), emissiveIntensity: 1.0, roughness: 0.4, tile: 1, cast: false }, { noWet: true });
  stdMat('lalique', { map: TEX.laliqueT, emissive: col(0xfff0d8), emissiveMap: TEX.laliqueT, emissiveIntensity: 0.55, roughness: 0.3, tile: 1 }, { noWet: true });
  stdMat('fleurM', { map: TEX.fleurT, alphaTest: 0.4, metalness: 0.7, roughness: 0.35, color: 0xe2b452, tile: 1, cast: false }, { noWet: true });
  stdMat('netM', { map: TEX.netT, alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.6, roughness: 0.4, color: 0xc8a050, tile: 0.25 }, { noWet: true });
  stdMat('carpet', { map: TEX.carpetT, roughness: 0.96, tile: 1.2 }, { noWet: true }); stdMat('border', { map: TEX.borderT, roughness: 0.9, tile: 1 }, { noWet: true });
  stdMat('coffeeL', { color: 0x3e220e, roughness: 0.12, tile: 1 }, { noWet: true }); stdMat('champL', { color: 0xf2e6b8, transparent: true, opacity: 0.55, roughness: 0.05, tile: 1, cast: false }, { noWet: true }); stdMat('wineL', { color: 0x4a0812, roughness: 0.08, tile: 1 }, { noWet: true }); stdMat('consomme', { color: 0x7a4a14, roughness: 0.1, tile: 1 }, { noWet: true }); stdMat('wax', { color: 0xf4efe2, roughness: 0.6, tile: 1 }, { noWet: true }); stdMat('almond', { color: 0x9a6a3a, roughness: 0.6, tile: 1 }, { noWet: true });
  stdMat('oeMenuM', { map: TEX.oeMenuT, roughness: 0.8, tile: 1 }, { noWet: true });
  stdMat('oeGlass', { color: 0x9aa8b0, transparent: true, opacity: 0.08, roughness: 0.03, metalness: 0.2, envMapIntensity: 2.2, side: THREE.DoubleSide, tile: 1, cast: false, receive: false }, { noWet: true });
  stdMat('oeMid', { vertexColors: true, roughness: 0.92, tile: 1 }, { noWet: true, key: 'oem', extraUniforms: { uHazeMul: OE.hz.mid } });
  stdMat('oeFar', { vertexColors: true, roughness: 1, tile: 1, cast: false }, { noWet: true, key: 'oef', extraUniforms: { uHazeMul: { value: 0.1 } } });
  stdMat('chaletLit', { color: 0x2a2018, emissive: col(0xffb060), emissiveIntensity: 0, roughness: 0.5, tile: 1, cast: false }, { noWet: true });
  stdMat('oeTer', { vertexColors: true, emissive: col(0x2a3446), emissiveIntensity: 0.32, roughness: 0.9, side: THREE.DoubleSide, tile: 1, cast: false }, { noWet: true, key: 'oet3', fragPars: NOISE_P + OE_PHP + 'uniform float uScroll; uniform float uSpark;\n', afterMap: OE_TER, afterNormal: OE_TER_N, afterEmissive: 'totalEmissiveRadiance += vec3(0.9, 0.95, 1.0) * oeSpark * uSpark;', extraUniforms: Object.assign({ uHazeMul: OE.hz.ter, uScroll: OE.scrollU, uSpark: OE.sparkU }, OE.phU) });
  stdMat('stoneV', { map: TEX.masonryT, color: 0xd4cdc2, roughness: 0.95, tile: 1 }, { noWet: true, key: 'stv', extraUniforms: { uHazeMul: OE.hz.stone } });
  stdMat('oeIce', { vertexColors: true, roughness: 0.22, metalness: 0.05, side: THREE.DoubleSide, tile: 1, cast: false }, { noWet: true, key: 'oei', extraUniforms: { uHazeMul: OE.hz.ice } });
  stdMat('oeMtn', { color: 0xffffff, roughness: 0.95, tile: 1, cast: false }, { noWet: true, key: 'mtn2', vertPars: 'varying vec3 vOP; varying vec3 vON;\n', vertMain: 'vOP = position; vON = normal;', fragPars: NOISE_P + OE_PHP + 'varying vec3 vOP; varying vec3 vON; uniform float uGlow; uniform float uTw;\n', extraUniforms: Object.assign({ uHazeMul: OE.hz.mtn, uGlow: OE.glow, uTw: OE.tw }, OE.phU), afterMap: OE_MTN, afterEmissive: OE_MTN_EMIT });
  { const [cv, g] = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; return [c, c.getContext('2d')]; })(); g.fillStyle = '#5a5650'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) for (let c2 = -1; c2 < 5; c2++) { const x = c2 * 64 + (r % 2) * 32, y = r * 32, v = 70 + Math.random() * 50; g.fillStyle = `rgb(${v + 10},${v + 6},${v})`; g.fillRect(x + 2, y + 2, 60, 28); } TEX.masonryT = canvasTex(cv); TEX.masonryT.wrapS = TEX.masonryT.wrapT = THREE.RepeatWrapping; TEX.masonryT.repeat.set(0.3, 0.3); }
  stdMat('tunIn', { color: 0x221e1a, roughness: 0.95, side: THREE.BackSide, tile: 1 }, { noWet: true }); stdMat('portalM', { map: TEX.masonryT, color: 0xd8d2ca, roughness: 0.95, side: THREE.DoubleSide, tile: 1 }, { noWet: true });
  stdMat('snowM', { color: 0xe2e8ef, map: TEX.snowT.map, normalMap: TEX.snowT.normal, roughnessMap: TEX.snowT.rough, roughness: 1, tile: 1, cast: false }, { noWet: true, key: 'snw', extraUniforms: { uHazeMul: { value: 0.35 } } });
  if (!OE.mbU) OE.mbU = { uMB: { value: new THREE.Vector3() }, uMBRes: { value: new THREE.Vector2(1, 1) }, uBalMB: { value: 0 } };
  stdMat('ballastM', { map: TEX.ballastT, roughness: 0.95, tile: 1, cast: false }, { noWet: true, key: 'obal', extraUniforms: OE.mbU, fragPars: 'uniform float uBalMB;\n',
    mapFrag: '#ifdef USE_MAP\n{ vec4 bs = vec4(0.0); for (int i = 0; i < 8; i++) { float k = float(i) / 7.0 - 0.5; bs += texture2D(map, vUv + vec2(uBalMB * k, 0.0)); } vec4 texelColor = mapTexelToLinear(bs / 8.0); diffuseColor *= texelColor; }\n#endif' });
  SHU.uCanyon.value = 0;
}
// ---------- the carriage ----------
function oeBox(w, h, d, m, x, y, z, ry) { SB.add(boxF(w, h, d), m, mtx(x, y, z, 0, ry || 0, 0)); }
function buildCarriage() {
  const M = MATS.mahog, Br = MATS.brass, WL = 0.58;
  oeBox(19.4, 0.1, 2.96, MATS.mahogDark, 0, -0.05, 0);
  { const cp = planeM(19.2, 2.8); cp.rotateX(-PI / 2); SB.add(cp, MATS.carpet, mtx(0, 0.003, 0)); for (const z of [-0.43, 0.63]) { const b = planeUV(19.2, 0.07, [0, 0, 19.2 / 2, 1]); b.rotateX(-PI / 2); SB.add(b, MATS.border, mtx(0, 0.005, z)); } }
  for (const s of [-1, 1]) {
    const zw = s * 1.44, zi = s * 1.4;
    oeBox(19.2, 0.92, 0.08, M, 0, 0.46, zw); oeBox(19.2, 0.3, 0.08, M, 0, 2.0, zw);
    let px = -9.6; for (const xc of BAYS) { const a = xc - WL; oeBox(a - px, 0.96, 0.08, M, (a + px) / 2, 1.38, zw); px = xc + WL; } oeBox(9.6 - px, 0.96, 0.08, M, (9.6 + px) / 2, 1.38, zw);
    oeBox(19.2, 0.06, 0.1, MATS.mahogDark, 0, 2.14, s * 1.37); oeBox(19.2, 0.012, 0.012, Br, 0, 2.108, s * 1.322);
    for (const xc of BAYS) {
      const g = new THREE.PlaneGeometry(WL * 2, 0.96); SB.add(g, MATS.oeGlass, mtx(xc, 1.38, s * 1.46, 0, s > 0 ? PI : 0, 0));
      for (const yy of [0.935, 1.84]) oeBox(WL * 2 + 0.12, 0.05, 0.07, M, xc, yy, s * 1.385); for (const dx of [-WL - 0.03, WL + 0.03]) oeBox(0.06, 1.0, 0.07, M, xc + dx, 1.385, s * 1.385);
      for (const yy of [0.965, 1.81]) oeBox(WL * 2, 0.012, 0.012, Br, xc, yy, s * 1.35); for (const dx of [-WL, WL]) oeBox(0.012, 0.86, 0.012, Br, xc + dx, 1.385, s * 1.35);
      oeBox(WL * 2 + 0.14, 0.035, 0.13, M, xc, 0.93, s * 1.34); hitBox('Curtains', xc, 1.38, s * 1.36, 1.1, 0.9, 0.2, 'curtain:' + ((s < 0 ? 0 : 8) + BAYS.indexOf(xc)));
      for (const [yy, hh] of [[0.2, 0.012], [0.74, 0.012]]) oeBox(1.6, hh, 0.006, Br, xc, yy, zi - s * 0.003); oeMarqPanel(xc, 0.47, 1.58, 0.52, s); for (const dx of [-0.8, 0.8]) oeBox(0.012, 0.55, 0.006, Br, xc + dx, 0.47, zi - s * 0.003);
      // luggage rack, net and the odd suitcase
      for (const dz of [0.05, 0.36]) addRod(SB, Br, [xc - 1.0, 2.04, s * (1.4 - dz)], [xc + 1.0, 2.04, s * (1.4 - dz)], 0.011, 8);
      { const n = new THREE.PlaneGeometry(2.0, 0.32); n.rotateX(-PI / 2 + s * 0.12); SB.add(n, MATS.netM, mtx(xc, 2.02, s * 1.195)); }
      for (const dx of [-1.0, 1.0]) addRod(SB, Br, [xc + dx, 2.04, s * 1.04], [xc + dx, 1.9, s * 1.4], 0.01, 6);
      if (hashI(Math.round(xc * 10), s, 7) % 3 !== 0) { const L = 0.55 + 0.1 * (hashI(Math.round(xc * 10), s, 8) % 3), cx = xc + (hashI(Math.round(xc * 10), s, 9) % 2 ? -0.35 : 0.3); oeBox(L, 0.2, 0.34, MATS.leather, cx, 2.15, s * 1.2); for (const dd of [-L * 0.3, L * 0.3]) oeBox(0.035, 0.205, 0.345, MATS.leatherDk, cx + dd, 2.15, s * 1.2); oeBox(0.12, 0.03, 0.02, Br, cx, 2.26, s * 1.2); }
      // curtains tied back with gold cords
      for (const sd of [-1, 1]) { const cx0 = xc + sd * (WL + 0.13), segX = 6, segY = 14, cg = new THREE.PlaneGeometry(0.34, 0.98, segX, segY), p = cg.attributes.position;
        for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.34 + 0.5, v = p.getY(i) / 0.98 + 0.5, y = 0.88 + v * 0.98, tie = Math.exp(-Math.pow((y - 1.22) / 0.18, 2)), wdt = 0.34 * (1 - 0.62 * tie) * (y < 1.22 ? 0.75 + 0.25 * (1.22 - y) / 0.34 : 1); const x = cx0 + sd * 0.02 + (u - 0.5) * wdt - sd * tie * 0.06; p.setXYZ(i, x, y, s * (1.36 - 0.025 * Math.sin(u * PI * 4) - 0.02 * (1 - tie))); }
        cg.computeVertexNormals(); SB.add(cg, MATS.curtainV, null);
        const tx = cx0 - sd * 0.06; SB.add(new THREE.TorusGeometry(0.06, 0.008, 6, 14), MATS.goldRim, mtx(tx, 1.22, s * 1.33, PI / 2, 0, 0)); SB.add(cylG(0.012, 0.022, 0.12, 8), MATS.goldRim, mtx(tx, 1.11, s * 1.31)); SB.add(new THREE.ConeGeometry(0.025, 0.06, 8), MATS.goldRim, mtx(tx, 1.03, s * 1.31, PI, 0, 0)); }
    }
    // sconces on the piers
    for (let k = 0; k < BAYS.length - 1; k++) { const x = (BAYS[k] + BAYS[k + 1]) / 2; if (MATS.marq) { oeMarqPanel(x, 1.58, 0.6, 0.34, s); for (const yy of [1.405, 1.755]) oeBox(0.62, 0.012, 0.006, Br, x, yy, zi - s * 0.003); for (const dx of [-0.305, 0.305]) oeBox(0.012, 0.36, 0.006, Br, x + dx, 1.58, zi - s * 0.003); } oeBox(0.08, 0.2, 0.02, Br, x, 1.66, zi - s * 0.01); addRod(SB, Br, [x, 1.66, zi - s * 0.02], [x, 1.7, zi - s * 0.13], 0.008, 6); SB.add(latheG([[0, 0], [0.03, 0], [0.065, 0.1], [0.07, 0.13], [0, 0.13]], 12), MATS.decoGlass, mtx(x, 1.7, zi - s * 0.14)); halo(x, 1.78, zi - s * 0.14, 0.42, [1, 0.72, 0.4], 3); pool(x, zi - s * 0.4, 1.1, 0.4, 3); hitBox('Wall light', x, 1.76, zi - s * 0.14, 0.2, 0.25, 0.2, 'barlamps'); }
  }
  // barrel ceiling, ribs and Art Deco lamps
  { const R = 1.933, cy = 0.817, th = 0.81, v = new THREE.CylinderGeometry(R, R, 19.2, 28, 1, true, PI / 2 - th, th * 2); v.rotateZ(PI / 2); SB.add(v, MATS.ivory, mtx(0, cy, 0));
    for (let k = 0; k <= 15; k++) { const x = -9.0 + k * 1.2, r = new THREE.TorusGeometry(R - 0.03, 0.03, 6, 26, th * 2); r.rotateZ(PI / 2 - th); r.rotateY(PI / 2); SB.add(r, MATS.mahogDark, mtx(x, cy, 0)); }
    for (const x of [-7.2, -4.8, -2.4, 0, 2.4, 4.8, 7.2]) { SB.add(new THREE.CylinderGeometry(0.2, 0.27, 0.15, 8), MATS.decoGlass, mtx(x, 2.6, 0, 0, PI / 8, 0)); SB.add(new THREE.TorusGeometry(0.27, 0.014, 6, 8), Br, mtx(x, 2.525, 0, PI / 2, 0, PI / 8)); SB.add(cylG(0.21, 0.2, 0.05, 8), Br, mtx(x, 2.69, 0, 0, PI / 8, 0));
      for (let q = 0; q < 8; q++) { const a = q * PI / 4 + PI / 8; addRod(SB, Br, [x + Math.cos(a) * 0.2, 2.675, Math.sin(a) * 0.2], [x + Math.cos(a) * 0.27, 2.525, Math.sin(a) * 0.27], 0.006, 4); }
      halo(x, 2.55, 0, 0.55, [1, 0.74, 0.44], 0); pool(x, 0, 1.7, 0.45, 0); hitBox('Ceiling lamp', x, 2.58, 0, 0.6, 0.3, 0.6, 'string'); }
    // end walls with the lunette above the door
    for (const e of [-1, 1]) { const xw = e * 9.64; oeBox(0.08, 2.15, 0.98, M, xw, 1.075, -0.91); oeBox(0.08, 2.15, 0.98, M, xw, 1.075, 0.91); oeBox(0.08, 0.15, 0.84, M, xw, 2.075, 0);
      const sh = new THREE.Shape(); sh.moveTo(-1.4, 2.14); sh.absarc(0, cy, R, PI / 2 + th, PI / 2 - th, true); sh.lineTo(-1.4, 2.14); const lg = new THREE.ShapeGeometry(sh, 16); lg.rotateY(e > 0 ? -PI / 2 : PI / 2); SB.add(lg, M, mtx(e * 9.6, 0, 0));
      oeBox(0.05, 2.0, 0.84, M, e * 9.63, 1.0, 0); SB.add(planeUV(0.5, 0.7, OET.ok ? [0.1, 0, 0.9, 1] : [0, 0.55, 1, 1]), MATS.lalique, mtx(e * 9.6, 1.45, 0, 0, e > 0 ? -PI / 2 : PI / 2, 0)); oeBox(0.03, 0.1, 0.03, Br, e * 9.58, 1.02, 0.3); oeBox(0.012, 0.4, 0.12, Br, e * 9.595, 1.15, 0.3);
      for (const sd of [-1, 1]) { SB.add(planeUV(0.5, 1.05, OET.ok ? [0, 0, 1, 2] : [0, 0, 1, 1]), MATS.lalique, mtx(e * 9.594, 1.42, sd * 0.86, 0, e > 0 ? -PI / 2 : PI / 2, 0)); for (const yy of [0.885, 1.955]) oeBox(0.015, 0.014, 0.54, Br, e * 9.592, yy, sd * 0.86); for (const dz of [-0.265, 0.265]) oeBox(0.015, 1.08, 0.014, Br, e * 9.592, 1.42, sd * 0.86 + dz);
        // sideboards in the corners
        oeBox(1.1, 0.95, 0.48, MATS.burl || M, e * 9.0, 0.475, sd * 1.13); oeBox(1.12, 0.02, 0.5, Br, e * 9.0, 0.96, sd * 1.13);
        for (let q = 0; q < 4; q++) SB.add(cylG(0.035, 0.035, 0.3, 10), MATS.plainVC, mtx(e * 9.0 - 0.35 + q * 0.22, 1.12, sd * 1.22), { color: col(pick([0x2a4a2a, 0x6a3a12, 0x2a2a3a])) });
        colRect(e * 9.0, sd * 1.13, 0.55, 0.24, 0, 'sideboard'); }
    }
  }
  cover(-9.6, -1.42, 9.6, 1.42, () => 2.4, 0.3); aoBlob(0, -1.35, 9.6, 0.12, 0.35); aoBlob(0, 1.35, 9.6, 0.12, 0.35);
}
// ---------- tables, banquettes and the dressing ----------
function oeSetting(x, y, z, dir) { const fwd = dir; SB.add(latheG([[0, 0], [0.09, 0], [0.11, 0.012], [0.112, 0.015], [0.1, 0.008], [0, 0.006]], 22), MATS.porcelainO, mtx(x, y, z)); SB.add(new THREE.TorusGeometry(0.104, 0.0025, 4, 28), MATS.goldRim, mtx(x, y + 0.013, z, PI / 2, 0, 0));
  SB.add(new THREE.ConeGeometry(0.055, 0.12, 4), MATS.linen, mtx(x, y + 0.07, z, 0, PI / 4, 0));
  for (const sd of [-1, 1]) { const zz = z + sd * 0.15 * fwd; oeBox(0.2, 0.004, 0.016, MATS.silver, x, y + 0.004, zz); if (sd < 0) for (let q = -1; q <= 1; q++) oeBox(0.04, 0.003, 0.003, MATS.silver, x + 0.11 * fwd, y + 0.004, zz + q * 0.006); }
  SB.add(latheG([[0, 0], [0.032, 0], [0.032, 0.004], [0.004, 0.01], [0.004, 0.09], [0.02, 0.1], [0.036, 0.13], [0.036, 0.17], [0.033, 0.17], [0.033, 0.13], [0.018, 0.103], [0, 0.1]], 16), MATS.crystal, mtx(x + 0.16 * fwd, y, z + 0.13 * fwd)); }
function oeVase(x, y, z) { SB.add(latheG([[0, 0], [0.024, 0], [0.028, 0.04], [0.014, 0.1], [0.016, 0.11], [0.012, 0.11], [0.01, 0.1], [0, 0.005]], 12), MATS.crystal, mtx(x, y, z));
  if (typeof kitBouquet === 'function') { kitBouquet(SB, x, y + 0.11, z, { R: 0.035, h: 0.07, n: 3, s: 0.026, th: 0.7, lv: 4, mix: [['rose', x > 0 ? 'blush' : 'white', 1]] }); return; }
  for (let k = 0; k < 3; k++) { const a = k * 2.2 + x * 3, ln = 0.03 + 0.015 * k, hx = x + Math.cos(a) * ln, hz = z + Math.sin(a) * ln, hy = y + 0.2 + 0.03 * k; addRod(SB, MATS.stemG || MATS.iron, [x, y + 0.02, z], [hx, hy, hz], 0.0025, 4);
    for (let p = 0; p < 6; p++) { const pa = p * TAU / 6 + a; SB.add(ellG(0.016, 0.004, 0.009, 6, 4), MATS.petalW, mtx(hx + Math.cos(pa) * 0.012, hy, hz + Math.sin(pa) * 0.012, 0, -pa, 0.3), { color: col(0xfbf8f0) }); } SB.add(ellG(0.007, 0.006, 0.007, 6, 4), MATS.petalW, mtx(hx, hy + 0.003, hz), { color: col(0xe8c040) }); } }
function oeLamp(x, y, z) { SB.add(latheG([[0, 0], [0.055, 0], [0.055, 0.012], [0.03, 0.025], [0.012, 0.04], [0.01, 0.24], [0.018, 0.25], [0, 0.25]], 14), MATS.brass, mtx(x, y, z)); SB.add(new THREE.CylinderGeometry(0.055, 0.1, 0.13, 14, 1, true), MATS.shadeM, mtx(x, y + 0.3, z)); SB.add(new THREE.TorusGeometry(0.1, 0.004, 4, 20), MATS.brass, mtx(x, y + 0.235, z, PI / 2, 0, 0));
  halo(x, y + 0.29, z, 0.36, [1, 0.74, 0.45], 1); pool(x, z, 0.95, 0.6, 1); hitBox('Table lamp', x, y + 0.25, z, 0.25, 0.4, 0.25, 'lanterns'); }
function oeShakers(x, y, z) { for (const d of [-0.025, 0.025]) { SB.add(cylG(0.012, 0.014, 0.06, 10), MATS.silver, mtx(x + d, y + 0.03, z)); SB.add(ellG(0.012, 0.01, 0.012, 8, 6), MATS.silver, mtx(x + d, y + 0.062, z)); } }
function oeTableBay(xc, s, dress) {
  const left = s < 0, w = left ? 0.94 : 0.74, zc = left ? -0.91 : 1.01, tw = left ? 0.92 : 0.78, td = left ? 0.82 : 0.64, tz = left ? -0.95 : 1.03, top = 0.775, V = MATS.velvet, M = MATS.mahog;
  oeBox(tw, 0.025, td, MATS.linen, xc, 0.7625, tz);
  { const skirt = (len, cx, cz, ry, seed) => { const g = new THREE.PlaneGeometry(len, 0.3, Math.max(8, Math.round(len * 30)), 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), t = (0.15 - p.getY(i)) / 0.3; p.setZ(i, (Math.sin(u * 30 + seed) * 0.011 + Math.sin(u * 11 + seed * 2) * 0.006) * t + 0.002); } g.computeVertexNormals(); SB.add(g, MATS.linen, mtx(cx, 0.75 - 0.15, cz, 0, ry, 0)); };
    const az = tz + (left ? td / 2 : -td / 2); skirt(tw, xc, az, left ? 0 : PI, xc); skirt(td, xc - tw / 2, tz, -PI / 2, xc + 1); skirt(td, xc + tw / 2, tz, PI / 2, xc + 2); }
  oeBox(0.06, 0.7, 0.06, MATS.brass, xc, 0.35, tz + (left ? 0.2 : -0.15));
  for (const sd of [-1, 1]) { const sx = xc + sd * 0.75; oeBox(0.5, 0.36, w - 0.06, M, sx, 0.18, zc); oeBox(0.5, 0.11, w - 0.06, V, sx, 0.415, zc); oeBox(0.5, 0.012, 0.012, MATS.goldRim, sx, 0.47, zc + (left ? (w - 0.06) / 2 : -(w - 0.06) / 2)); }
  colRect(xc, tz, tw / 2, td / 2, 0, 'table'); aoBlob(xc, zc, 1.0, w / 2 + 0.05, 0.35);
  if (dress === 'main') return;
  const lz = left ? -1.24 : 1.24; oeLamp(xc, top, lz); oeVase(xc - 0.12, top, lz + (left ? 0.16 : -0.16)); oeShakers(xc + 0.13, top, lz + (left ? 0.18 : -0.18));
  const zs = left ? [tz + 0.2, tz - 0.12] : [tz + 0.0]; for (const z of zs) { oeSetting(xc - 0.28, top, z, 1); oeSetting(xc + 0.28, top, z, -1); }
}
function oeBack(xb, s, faces) { const left = s < 0, w = left ? 0.94 : 0.74, zc = left ? -0.91 : 1.01, M = MATS.mahog;
  oeBox(0.1, 1.32, w, M, xb, 0.66, zc); oeBox(0.13, 0.04, w + 0.02, M, xb, 1.34, zc); oeBox(0.135, 0.012, w + 0.025, MATS.goldRim, xb, 1.315, zc);
  for (const f of faces) { oeBox(0.05, 0.74, w - 0.1, MATS.velvet, xb + f * 0.075, 0.86, zc); for (const dz of [-(w - 0.1) / 2, (w - 0.1) / 2]) oeBox(0.054, 0.74, 0.012, MATS.goldRim, xb + f * 0.075, 0.86, zc + dz);
    SB.add(planeUV(0.2, 0.2, [0, 0, 1, 1]), MATS.fleurM, mtx(xb + f * 0.102, 1.07, zc, 0, f > 0 ? PI / 2 : -PI / 2, 0)); } }
function buildTables() {
  for (const xc of BAYS) oeTableBay(xc, -1, xc === 1.05 ? 'main' : 'std');
  for (const xc of BAYS) if (xc !== -7.35) oeTableBay(xc, 1, 'std');
  for (const xb of [-8.4, -6.3, -4.2, -2.1, 0, 2.1, 4.2, 6.3, 8.4]) { oeBack(xb, -1, [-1, 1].filter(f => Math.abs(xb + f * 0.5) < 9)); if (xb > -8) oeBack(xb, 1, xb === -6.3 ? [1] : [-1, 1].filter(f => Math.abs(xb + f * 0.5) < 9)); }
  // the main window table: coffee, silver pot, menu, napkin, crystal, flowers, lamp
  const top = 0.775, xc = 1.05; oeLamp(xc + 0.22, top, -1.25); oeVase(xc + 0.02, top, -1.2); oeShakers(xc + 0.3, top, -1.0);
  { const mg = planeUV(0.12, 0.18, [0, 0, 1, 1]); SB.add(mg, MATS.oeMenuM, mtx(0.86, top + 0.004, -1.06, -PI / 2, 0, 0.35)); hitBox('Menu', 0.86, top + 0.04, -1.06, 0.25, 0.15, 0.25, 'menu'); }
  oeBox(0.16, 0.012, 0.11, MATS.linen, 0.66, top + 0.006, -0.6, 0.2); SB.add(latheG([[0, 0], [0.032, 0], [0.032, 0.004], [0.004, 0.01], [0.004, 0.09], [0.02, 0.1], [0.036, 0.13], [0.036, 0.17], [0.033, 0.17], [0.033, 0.13], [0.018, 0.103], [0, 0.1]], 16), MATS.crystal, mtx(0.92, top, -0.66));
  oeSetting(1.36, top, -1.08, -1);
  OE.steam.push([0.76, top + 0.07, -0.82]); PL.table = [1.27, 1.2, -1.2]; PL.ceil = [0, 2.5, 0]; PL.sconce = [2.1, 1.75, -1.25];
}
// ---------- the moving Alpine world ----------
const OE_SEG = 450, OE_VAR = [{ k: 'spruce', h: [11, 26], near: 10, mid: 420 }, { k: 'spruceB', h: [9, 22], near: 8, mid: 360 }, { k: 'fir', h: [10, 22], near: 6, mid: 200 }, { k: 'pine', h: [12, 22], near: 2, mid: 80 }, { k: 'larch', h: [10, 19], near: 2, mid: 60 }, { k: 'birch', h: [7, 13], near: 3, mid: 50 }];
function oeMixS(a, b, t) { const A = hex3(a), B = hex3(b); return [0, 1, 2].map(i => Math.pow(A[i] + (B[i] - A[i]) * t, 2.2)); }
function oeN(x, z, s) { const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); return lerp(lerp(hashI(xi, zi, s), hashI(xi + 1, zi, s), u), lerp(hashI(xi, zi + 1, s), hashI(xi + 1, zi + 1, s), u), v); }
function oeF(x, z, s, o) { let t = 0, a = 0.5, n = 0, f = 1; for (let i = 0; i < o; i++) { t += a * oeN(x * f, z * f, s + i * 13); n += a; a *= 0.5; f *= 2.03; } return t / n; }
function oeForest(g, za, sd) { return oeF(g * 0.007, za * 0.007, 510 + (sd > 0 ? 0 : 50), 3); }
function oeRiverZ(g) { return 150 + 70 * Math.sin(g / 230) + 28 * Math.sin(g / 97 + 1.3); }
function oeSeg(k) { const fixed = ['valley', 'forest', 'gorge', 'valley', 'lake', 'forest', 'cliff', 'shelf', 'valley'];
  if (k >= 0 && k < fixed.length) return fixed[k]; const pick = q => { const h = hashI(q, 3, 901); return h < 0.26 ? 'valley' : h < 0.5 ? 'forest' : h < 0.6 ? 'lake' : h < 0.7 ? 'gorge' : h < 0.85 ? 'cliff' : 'shelf'; };
  const t = pick(k); return t === 'gorge' && pick(k - 1) === 'gorge' ? 'forest' : t; }
function oeLakeM(za) { return sstep(22, 60, za) * (1 - sstep(380, 520, za)); }
function oeO(ty, g, za, sd, t) {
  const k = sd > 0 ? 0 : 50, near = sstep(8, 40, za), n1 = oeF(g * 0.006, za * 0.006, 501 + k, 3) * 7,
    far = Math.pow(sstep(300, 1600, za), 1.6) * (170 + 170 * oeF(g * 0.0015, za * 0.002, 502 + k, 3)) + sstep(500, 1600, za) * (oeF(g * 0.004, za * 0.004, 503 + k, 4) - 0.42) * 90, base = near * n1 + far;
  if (ty === 'forest') return base + near * 32 * sstep(20, 260, za) * (0.6 + 0.4 * oeF(g * 0.01, za * 0.01, 504 + k, 2));
  if (ty === 'lake' && sd < 0) return lerp(base, -1.9, oeLakeM(za));
  if (ty === 'cliff' && sd > 0) return base + 58 * sstep(9, 55, za) * (0.75 + 0.5 * oeF(g * 0.02, za * 0.02, 505, 3)) + far * 0.4;
  if (ty === 'shelf' && sd < 0) return near * n1 * 0.4 - 46 * sstep(9, 120, za) * (1 - sstep(700, 1400, za)) + far;
  if (ty === 'shelf' && sd > 0) return base + 26 * sstep(15, 200, za);
  if (ty === 'gorge') { const tt = Math.abs(t - 0.5) * 2, d = 60 * (1 - sstep(0.5, 0.95, tt)) * (1 - 0.4 * sstep(600, 1600, za)); return n1 * 0.4 - d + far * sstep(0.4, 0.9, tt) + 25 * sstep(0.45, 0.9, tt) * sstep(30, 300, za); }
  return base; }
function oeH(g, za, sd) { const u = g / OE_SEG, k = Math.floor(u), t = u - k; let o = oeO(oeSeg(k), g, za, sd, t);
  if (t < 0.12) o = lerp(oeO(oeSeg(k - 1), g, za, sd, t + 1), o, 0.5 + 0.5 * t / 0.12); else if (t > 0.88) o = lerp(o, oeO(oeSeg(k + 1), g, za, sd, t - 1), 0.5 * (t - 0.88) / 0.12);
  return -1.36 + o; }
function oeDens(g, za, sd) { const ty = oeSeg(Math.floor(g / OE_SEG)), patch = sstep(0.36, 0.6, oeForest(g, za, sd)); let d;
  switch (ty) { case 'forest': d = 0.55 + 0.45 * patch; break; case 'valley': d = 0.06 + 0.62 * patch * sstep(110, 480, za); break;
    case 'lake': d = sd < 0 ? (oeLakeM(za) > 0.05 ? 0 : 0.1 + 0.5 * patch) : 0.15 + 0.5 * patch; break; case 'cliff': d = sd > 0 ? 0.22 + 0.3 * patch : 0.15 + 0.5 * patch; break;
    case 'shelf': d = 0.2 + 0.6 * patch; break; case 'gorge': d = 0.25 + 0.5 * patch; break; default: d = 0.3; }
  if (sd < 0 && (ty === 'valley' || ty === 'forest') && Math.abs(za - oeRiverZ(g)) < 16) d = 0; return d; }
function oeVarPick(y) { const r = rnd(); if (y < 30 && r < 0.06) return 5; if (r < 0.11) return 4; if (r < 0.17 && y < 200) return 3; if (r < 0.34) return 2; return r < 0.68 ? 0 : 1; }
const OE_ZR = [1.8, 3.5, 5.5, 8, 11, 15, 20, 27, 36, 48, 64, 85, 112, 148, 195, 255, 330, 425, 545, 690, 870, 1090, 1350, 1600];
// ---------- trees: a painted branch sheet, card-built models, and photographed impostors ----------
function oeFrondTex() { const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'), R = (a, b) => a + Math.random() * (b - a), greens = ['#143a1e', '#1a4524', '#21502b', '#0f2f17', '#285c33', '#1d4a26'];
  const frond = (ox, oy, type, snow) => { const W = 244, H = 196, cy = oy + H * 0.46, tw = [[ox + 4, cy, ox + W - 4, cy + 14, 1]];
    for (let i = 0; i < 16; i++) { const t = 0.06 + i * 0.058, x = ox + 4 + t * (W - 8), y = cy + t * 14, len = (1 - t * 0.7) * (type === 2 ? 58 : 72) * R(0.75, 1.1); for (const s of [-1, 1]) { const a = s * R(0.6, 1.0); tw.push([x, y, x + Math.cos(a) * len * 0.85 + len * 0.3, y + Math.sin(a) * len * 0.75, 0]); } }
    const usePh = PH_IMG.spruce && type !== 3; if (usePh) oeSprucePhoto(g, ox, oy, W, H, cy, type); if (!usePh) for (const [x0, y0, x1, y1, main] of tw) { const L = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / L, dy = (y1 - y0) / L, ang = Math.atan2(dy, dx);
      if (type === 3) { g.strokeStyle = 'rgba(78,66,58,0.97)'; g.lineWidth = main ? 2.4 : 1.3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); const n = Math.floor(L / 7);
        for (let k = 0; k < n; k++) { const t = k / n, px = x0 + dx * L * t, py = y0 + dy * L * t, a = ang + (k % 2 ? 0.75 : -0.75), l = R(5, 15) * (1 - t * 0.5); g.lineWidth = 0.9; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); g.stroke(); } continue; }
      g.lineCap = 'round'; for (const [lw, cl] of [[main ? 20 : 13, '#102c17'], [main ? 13 : 8, '#183c22']]) { g.strokeStyle = cl; g.lineWidth = lw * (type === 2 ? 1.2 : 1); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * 0.97, y0 + (y1 - y0) * 0.97); g.stroke(); }
      g.strokeStyle = '#2e2418'; g.lineWidth = main ? 1.6 : 0.8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); const n = Math.floor(L / 1.3);
      for (let k = 0; k < n; k++) { const t = k / n, px = x0 + dx * L * t, py = y0 + dy * L * t, taper = 1 - t * 0.45; for (const s of [-1, 1]) { const a = ang + s * (type === 2 ? R(1.35, 1.75) : R(0.85, 1.5)), l = R(5, 9) * taper * (type === 2 ? 1.35 : 1); g.strokeStyle = greens[Math.floor(Math.random() * greens.length)]; g.lineWidth = R(1.1, 1.9); g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); g.stroke(); } } }
    if (usePh) g.globalCompositeOperation = 'source-atop'; if (snow > 0) for (const [x0, y0, x1, y1] of tw) { const m = Math.round(R(2, 5) * snow); for (let k = 0; k < m; k++) { const t = R(0.08, 0.9), px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t - R(2, 5), rx = R(6, 15) * (0.5 + 0.5 * snow), ry = rx * R(0.35, 0.55), gr = g.createLinearGradient(px, py - ry, px, py + ry); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.65, '#e9eff6'); gr.addColorStop(1, '#a7b6c6'); g.fillStyle = gr; g.beginPath(); g.ellipse(px, py, rx, ry, R(-0.25, 0.25), 0, TAU); g.fill(); } } };
  const so = () => { g.globalCompositeOperation = 'source-over'; }; frond(4, 8, 0, 1.0); so(); frond(260, 8, 0, 0.4); so(); frond(4, 264, 2, 0.8); so(); frond(260, 264, 3, 0.35); so();
  const bark = (x, y, base, mark) => { g.fillStyle = base; g.fillRect(x, y, 112, 34); for (let i = 0; i < 70; i++) { g.fillStyle = mark; g.fillRect(x + R(0, 108), y + R(0, 32), R(2, 10), R(1, 3)); } };
  bark(8, 216, '#4a3c32', 'rgba(20,14,10,0.5)'); bark(264, 216, '#e9e6df', 'rgba(25,22,20,0.85)'); bark(8, 472, '#9a5a34', 'rgba(60,30,15,0.5)');
  const t = canvasTex(cv); t.generateMipmaps = true; return t; }
function oeTreeGeo(kind, seed) {
  let st = (seed * 7919 + 13) % 233280; const r2 = () => (st = (st * 9301 + 49297) % 233280) / 233280, P = [], N = [], U = [], C = [], I = [];
  const FU = k => { const cx = k % 2, cy = Math.floor(k / 2); return [(256 * cx + 4) / 512, 1 - (256 * cy + 208) / 512, (256 * cx + 252) / 512, 1 - (256 * cy + 8) / 512]; }, BU = k => [(256 * (k % 2) + 64) / 512, 1 - (256 * Math.floor(k / 2) + 233) / 512];
  const nrm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const quad = (a, b, c, d, uv, n, ca, cb) => { const o = P.length / 3; for (const p of [a, b, c, d]) P.push(p[0], p[1], p[2]); for (let i = 0; i < 4; i++) N.push(n[0], n[1], n[2]); U.push(uv[0], uv[3], uv[0], uv[1], uv[2], uv[1], uv[2], uv[3]); for (const q of [ca, ca, cb, cb]) C.push(q, q, q * 0.98); I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  const trunk = (y0, y1, ra, rb, bk, sh) => { const uv = BU(bk); for (let i = 0; i < 6; i++) { const a0 = i / 6 * TAU, a1 = (i + 1) / 6 * TAU, o = P.length / 3; for (const [a, r, y] of [[a0, ra, y0], [a1, ra, y0], [a1, rb, y1], [a0, rb, y1]]) { P.push(Math.cos(a) * r, y, Math.sin(a) * r); U.push(uv[0], uv[1]); C.push(sh, sh, sh); } const am = (a0 + a1) / 2; for (let q = 0; q < 4; q++) N.push(Math.cos(am), 0, Math.sin(am)); I.push(o, o + 2, o + 1, o, o + 3, o + 2); } };
  const branch = (y, ang, L, droop, hgt, cell, ao) => { const dir = [Math.cos(ang), 0, Math.sin(ang)], B = [dir[0] * 0.01, y, dir[2] * 0.01], T = [dir[0] * L * Math.cos(droop), y - L * Math.sin(droop) + L * 0.08, dir[2] * L * Math.cos(droop)], S = [-dir[2], 0, dir[0]], uv = FU(cell), hb = hgt * 0.5, ht = hgt * 0.32;
    const va = kind === 'fir' ? 0.95 : 0.6; for (const sg of [-1, 1]) { const a = sg * va, W = [S[0] * Math.sin(a), Math.cos(a), S[2] * Math.sin(a)], at = (P0, f) => [P0[0] + W[0] * f, P0[1] + W[1] * f, P0[2] + W[2] * f];
      quad(at(B, hb * 0.45), at(B, -hb), at(T, -ht), at(T, ht * 0.5), uv, nrm([S[0] * sg * 0.3 + dir[0] * 0.4, 0.85, S[2] * sg * 0.3 + dir[2] * 0.4]), ao * 0.7, ao); } };
  if (kind === 'pine') { trunk(0, 0.62, 0.016, 0.01, 0, 0.5); trunk(0.62, 0.98, 0.01, 0.003, 4, 0.8);
    for (let q = 0; q < 28; q++) { const yn = 0.6 + r2() * 0.38, rad = 0.16 * Math.sin(PI * (yn - 0.55) / 0.47) + 0.03, L = rad * (0.7 + r2() * 0.5); branch(yn, r2() * TAU, L, -0.15 + r2() * 0.35, L * 0.75, 1, 0.55 + 0.45 * (yn - 0.6) / 0.4); } }
  else if (kind === 'birch') { trunk(0, 0.95, 0.012, 0.003, 1, 0.95); for (let q = 0; q < 30; q++) { const yn = 0.32 + r2() * 0.62, rad = 0.13 * Math.sin(PI * (yn - 0.28) / 0.72) + 0.02, L = rad * (0.8 + r2() * 0.4); branch(yn, r2() * TAU, L, -0.55 + r2() * 0.35, L * 0.8, 3, 0.75); } }
  else { const wide = kind === 'spruceB' ? 1.2 : kind === 'fir' ? 1.15 : kind === 'larch' ? 0.95 : 1.0, nw = kind === 'larch' ? 13 : 17; trunk(0, 1.0, 0.014, 0.002, 0, 0.55);
    for (let i = 0; i < nw; i++) { const yn = 0.08 + 0.9 * (i / (nw - 1)) + (r2() - 0.5) * 0.02, rad = (0.17 * Math.pow(Math.max(0, 1 - yn), 0.9) + 0.012) * wide, m = 5 + Math.floor(r2() * 3) + (yn < 0.5 ? 1 : 0);
      for (let j = 0; j < m; j++) { const L = rad * (0.85 + r2() * 0.3), droop = kind === 'fir' ? 0.05 + 0.15 * (1 - yn) : kind === 'larch' ? 0.25 + 0.2 * (1 - yn) : 0.3 + 0.4 * (1 - yn), cell = kind === 'fir' ? 2 : kind === 'larch' ? 3 : (r2() < 0.7 ? 0 : 1);
        branch(yn, i * 2.39 + j * TAU / m + (r2() - 0.5) * 0.6, L, droop, L * (kind === 'fir' ? 0.6 : 0.82), cell, 0.55 + 0.45 * yn); } }
    const uvT = FU(kind === 'larch' ? 3 : 1); for (const a of [0, PI / 2]) { const c = Math.cos(a) * 0.022, s = Math.sin(a) * 0.022; quad([-c, 1.05, -s], [-c, 0.9, -s], [c, 0.9, s], [c, 1.05, s], uvT, [0, 1, 0], 0.9, 1.0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; }
function oeBake(geos) { const W = 256, H = 512, rt = new THREE.WebGLRenderTarget(W * 8, H, { depthBuffer: true }), sc = new THREE.Scene(), mat = new THREE.MeshBasicMaterial({ map: TEX.oeFrond, vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide, toneMapped: false }), cam = new THREE.OrthographicCamera(-0.25, 0.25, 1.06, -0.02, 0.01, 10);
  cam.position.set(0, 0, 3); cam.lookAt(0, 0, 0); const pc = new THREE.Color(); renderer.getClearColor(pc); const pa = renderer.getClearAlpha(); renderer.setClearColor(0x16251a, 0); rt.scissorTest = true;
  geos.forEach((geo, i) => { const m = new THREE.Mesh(geo, mat); m.rotation.y = i * 0.7; sc.add(m); rt.viewport.set(i * W, 0, W, H); rt.scissor.set(i * W, 0, W, H); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); sc.remove(m); });
  const buf = new Uint8Array(W * 8 * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W * 8, H, buf); renderer.setRenderTarget(null); renderer.setClearColor(pc, pa); rt.dispose();
  const tex = new THREE.DataTexture(buf, W * 8, H, THREE.RGBAFormat); tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = Math.min(4, MAXANISO); tex.needsUpdate = true; return tex; }
function oeStarGeo(i) { const P = [], N = [], U = [], I = [], u0 = i / 8 + 0.0015, u1 = (i + 1) / 8 - 0.0015;
  for (const a of [0, PI / 3, 2 * PI / 3]) { const cx = Math.cos(a) * 0.25, cz = Math.sin(a) * 0.25, o = P.length / 3; P.push(-cx, 0, -cz, cx, 0, cz, cx, 1.06, cz, -cx, 1.06, -cz); for (let q = 0; q < 4; q++) N.push(-Math.sin(a) * 0.3, 0.95, Math.cos(a) * 0.3); U.push(u0, 0.04, u1, 0.04, u1, 1, u0, 1); I.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; }
// ---------- terrain, river, villages ----------
function oeTerrainGeo(sd) { const NX = 31, NZ = OE_ZR.length, idx = []; for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; if (sd > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NX * NZ * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NX * NZ * 3), 3)); g.setIndex(idx); return g; }
function oeFillTerrain(g, G0, sd) { const NX = 31, p = g.attributes.position, c = g.attributes.color;
  for (let j = 0; j < OE_ZR.length; j++) for (let i = 0; i < NX; i++) { const lx = -150 + i * 10, za = OE_ZR[j]; p.setXYZ(j * NX + i, lx, oeH(G0 + lx, za, sd), sd * za); }
  p.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); const n = g.attributes.normal;
  for (let k = 0; k < p.count; k++) { const lx = p.getX(k), za = Math.abs(p.getZ(k)), gg = G0 + lx, slope = 1 - Math.abs(n.getY(k)), ty = oeSeg(Math.floor(gg / OE_SEG)); let cl = oeMixS(0xd4dce6, 0xf4f7fa, oeN(gg * 0.05, za * 0.05, 520));
    if (sd < 0 && ty === 'lake' && oeLakeM(za) > 0.5) cl = oeMixS(0x9fb2c2, 0xe4ebf2, 0.35 + 0.5 * oeN(gg * 0.03, za * 0.08, 522)); 
    if (slope > 0.28 && za < 300) cl = oeMixS(0x58534e, 0xdfe6ee, clamp((slope - 0.28) * 3, 0, 0.75) > 0.4 ? 0.25 : 0.55); c.setXYZ(k, cl[0], cl[1], cl[2]); } c.needsUpdate = true; }
function oeRiverGeo() { const N = 61, idx = []; for (let i = 0; i < N - 1; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j, b = a + 1, c = a + 4, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(), col = new Float32Array(N * 4 * 3); for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) col.set(j === 0 || j === 3 ? lin(0xf2f5f9) : lin(0x8ea2b2), (i * 4 + j) * 3);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 4 * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); return g; }
function oeFillRiver(g, G0) { const p = g.attributes.position; for (let i = 0; i < 61; i++) { const lx = -150 + i * 5, gg = G0 + lx, ty = oeSeg(Math.floor(gg / OE_SEG)), on = ty === 'valley' || ty === 'forest', zc = oeRiverZ(gg), y = oeH(gg, zc, -1) - (on ? 0 : 8); [-10, -5.5, 5.5, 10].forEach((o, j) => p.setXYZ(i * 4 + j, lx, y + (j === 0 || j === 3 ? 0.3 : 0.12), -(zc + o))); } p.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); }
function oeChaletGeo() { const P = [], add = (g, c) => { vcolor(g, typeof c === 'function' ? c : () => lin(c)); P.push(g); }, B = (w, h, d, x, y, z, c) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); add(g, c); };
  B(10.2, 4.2, 8.2, 0, -0.9, 0, 0x7e7a74); B(9.8, 2.6, 7.8, 0, 2.5, 0, 0xece6da); B(10.2, 3.0, 8.2, 0, 5.3, 0, 0x4a2e1c); B(11.0, 0.3, 0.7, 0, 4.1, 4.45, 0x3a2414); B(11.0, 0.9, 0.08, 0, 4.7, 4.78, 0x3a2414);
  for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(13, 0.8, 6.4); g.rotateX(s * 0.5); g.translate(0, 7.8, s * 2.75); add(g, (px, py) => py > 7.9 ? lin(0xf4f6fa) : lin(0x2a1c12)); }
  B(0.8, 2.2, 0.8, 2.5, 9.1, 1.0, 0x6a6660); B(1.0, 0.25, 1.0, 2.5, 10.3, 1.0, 0xf4f6fa); return mergeGeos(P); }
function oeChaletWinGeo() { const P = []; for (const s of [-1, 1]) for (const x of [-3, 0, 3]) for (const y of [2.4, 5.3]) { const g = new THREE.BoxGeometry(1.0, 1.0, 0.1); g.translate(x, y, s * (y > 4 ? 4.12 : 3.92)); P.push(g); } return mergeGeos(P); }
function oeChurchGeo() { const P = [], add = (g, c) => { vcolor(g, typeof c === 'function' ? c : () => lin(c)); P.push(g); }, B = (w, h, d, x, y, z, c) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); add(g, c); };
  B(16, 9, 9, 0, 2.5, 0, 0xf2eee6); for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(17, 0.6, 5.8); g.rotateX(s * 0.62); g.translate(0, 8.6, s * 2.3); add(g, (px, py) => py > 8.7 ? lin(0xf4f6fa) : lin(0x3a3028)); }
  B(5, 19, 5, -9.5, 6.5, 0, 0xf2eee6); B(5.2, 2.2, 5.2, -9.5, 14.6, 0, 0x8a8478); { const g = new THREE.ConeGeometry(3.5, 11, 8); g.translate(-9.5, 21.4, 0); add(g, (px, py) => py < 18 ? lin(0xe8ecf2) : lin(0x34302c)); } return mergeGeos(P); }
function oeMountains(side) {
  const LEN = 36000, NX = 800, NZ = 56, z0 = 1400, z1 = 5600, pos = new Float32Array((NX + 1) * (NZ + 1) * 3), idx = [], sd = side > 0 ? 0 : 7;
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const k = j * (NX + 1) + i, x = -LEN / 2 + LEN * i / NX, v = j / NZ, zz = z0 + (z1 - z0) * v, u = (((x / 12000) % 1) + 1) % 1;
    const n = pfbm(u, v * 0.5 + sd * 0.07, 10, 3, 6, 301 + sd), r = 1 - Math.abs(2 * pfbm(u, v * 0.5 + 0.25, 22, 5, 5, 303 + sd) - 1), massif = pfbm(u, 0.3 + sd * 0.05, 3, 1, 2, 306 + sd), rise = Math.pow(sstep(0, 0.55, v), 1.2);
    let h = rise * (230 + 760 * massif * (0.55 + 0.45 * n) + 480 * r * r * (0.4 + massif)) + 20 * pfbm(u, v, 80, 8, 3, 305);
    for (const [px, pz, A, Rr] of (side < 0 ? [[1500, 4300, 1300, 1700], [7800, 4700, 1150, 1500]] : [[4200, 4500, 1350, 1800], [10200, 4200, 1100, 1450]])) { const dx = ((x - px) % 12000 + 18000) % 12000 - 6000, d = Math.hypot(dx, zz - pz), f = Math.max(0, 1 - d / Rr); if (f > 0) h += A * Math.pow(f, 1.45) * (0.78 + 0.22 * r); } pos[k * 3] = x; pos[k * 3 + 1] = -1.36 + h; pos[k * 3 + 2] = side * zz; }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; if (side > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, MATS.oeMtn); m.frustumCulled = false; OE.root.add(m); OE.mtn.push(m); }
// ---------- tiles that scroll past ----------
function oeTile(k) { const g = new THREE.Group(); OE.root.add(g); const T = { g, k, ter: [], ims: [], houses: [], church: null, river: null };
  OE_VAR.forEach((v, i) => { const im = new THREE.InstancedMesh(OE.star[i], MATS.oeImp, v.mid); im.frustumCulled = false; im.setColorAt(0, new THREE.Color(1, 1, 1)); g.add(im); T.ims.push(im); });
  for (const sd of [-1, 1]) { const tg = oeTerrainGeo(sd), m = new THREE.Mesh(tg, MATS.oeTer); m.frustumCulled = false; g.add(m); T.ter.push({ g: tg, sd }); }
  { const rg = oeRiverGeo(), m = new THREE.Mesh(rg, MATS.oeIce); m.frustumCulled = false; g.add(m); T.river = rg; }
  for (let h = 0; h < 7; h++) { const m = new THREE.Mesh(OE.chalet, MATS.oeMid); m.add(new THREE.Mesh(OE.chaletWin, OE.villM[h % 6])); const sm = new THREE.Mesh(OE.smokeG, OE.smokeM); sm.position.set(2.5, 10.4, 1.0); sm.renderOrder = 2; m.add(sm); g.add(m); T.houses.push(m); }
  T.church = new THREE.Mesh(OE.church, MATS.oeMid); g.add(T.church); OE.tiles.push(T); return T; }
// Refilling a far tile (9000 tries at planting trees) took ~11 ms on a desktop and ~30 ms on the Quest: a dropped frame or
// two every 20 s, and in a headset dropped frames make passing scenery judder. Planting and refills are now generators,
// run a slice per frame inside a small time budget (oeJobs); the tile being refilled is 1.2 km ahead, in the haze.
function* oePlantGen(ims, list, G0, n, zr, densMul, near) { const cnt = ims.map(() => 0), d = new THREE.Object3D(), col = new THREE.Color();
  for (let tries = 0; tries < n; tries++) { if ((tries & 511) === 511) yield; const sd = rnd() < 0.5 ? -1 : 1, za = zr(sd), lx = rnd(near ? -50 : -150, near ? 50 : 150), gg = G0 + lx; if (rnd() > Math.min(1, oeDens(gg, za, sd) * densMul)) continue; if (list && list(lx, za, sd)) continue;
    const y = oeH(gg, za, sd), v = oeVarPick(y); if (cnt[v] >= ims[v].count) continue; const vv = OE_VAR[v], sc = (vv.h[0] + rnd() * (vv.h[1] - vv.h[0])) * (near && za < 15 ? 0.8 : 1);
    d.position.set(lx, y - 0.4, sd * za); d.rotation.set(0, rnd(TAU), 0); d.scale.set(sc * rnd(0.85, 1.15), sc, sc * rnd(0.85, 1.15)); d.updateMatrix(); ims[v].setMatrixAt(cnt[v], d.matrix); col.setRGB(rnd(0.8, 1.08), rnd(0.85, 1.08), rnd(0.8, 1.05)); ims[v].setColorAt(cnt[v], col); cnt[v]++; }
  d.position.set(0, -500, 0); d.scale.set(0.001, 0.001, 0.001); d.updateMatrix(); ims.forEach((im, v) => { for (let i = cnt[v]; i < im.count; i++) im.setMatrixAt(i, d.matrix); im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }); }
function oePlant(...a) { for (const _ of oePlantGen(...a)); }
function oeFillTile(T, G0) { for (const _ of oeFillTileGen(T, G0)); }
function* oeFillTileGen(T, G0) { T.G0 = G0; for (const t of T.ter) { oeFillTerrain(t.g, G0, t.sd); yield; } oeFillRiver(T.river, G0); yield; T.vill = null;
  if (oeSeg(Math.floor(G0 / OE_SEG)) === 'valley' && rnd() < 0.75) { const sd = rnd() < 0.5 ? -1 : 1, x = rnd(-90, 90); let za = rnd(170, 460); if (sd < 0 && Math.abs(za - oeRiverZ(G0 + x)) < 45) za += 90; T.vill = { sd, x, za }; }
  const V = T.vill; yield* oePlantGen(T.ims, (lx, za, sd) => V && sd === V.sd && Math.hypot(lx - V.x, za - V.za) < 80, G0, 9000, () => 55 + Math.pow(rnd(), 1.55) * 1450, 1, false); oeApplyQ(T); yield;
  const nH = V ? 3 + Math.floor(rnd() * 5) : 0; T.houses.forEach((m, i) => { m.visible = i < nH; if (m.visible) { const lx = V.x + rnd(-55, 55), za = V.za + rnd(-45, 45); m.position.set(lx, oeH(G0 + lx, za, V.sd) - 0.4, V.sd * za); m.rotation.y = rnd(-0.3, 0.3) + (rnd() < 0.5 ? 0 : PI / 2); const sc = rnd(0.85, 1.2); m.scale.set(sc, sc, sc); m.children[0].material = OE.villM[Math.floor(rnd() * 6)]; } });
  T.church.visible = !!V && rnd() < 0.6; if (T.church.visible) { const lx = V.x + rnd(-30, 30), za = V.za + rnd(-25, 25); T.church.position.set(lx, oeH(G0 + lx, za, V.sd) - 0.4, V.sd * za); T.church.rotation.y = rnd(-0.4, 0.4); } }
function oeNearTile(k) { const g = new THREE.Group(); OE.root.add(g); const T = { g, k, ims: [], poles: [], rocks: [], banks: [] };
  OE_VAR.forEach((v, i) => { const im = new THREE.InstancedMesh(OE.tree[i], MATS.oeLeaf, v.near * 2); im.frustumCulled = false; im.setColorAt(0, new THREE.Color(1, 1, 1)); g.add(im); T.ims.push(im); });
  for (const x of [-25, 25]) { const p = new THREE.Mesh(OE.pole, MATS.oeMid); p.position.set(x, -1.36, 4.9); g.add(p); T.poles.push(p); } T.wires = new THREE.Mesh(OE.wires, MATS.oeMid); g.add(T.wires);
  for (let r = 0; r < 5; r++) { const m = new THREE.Mesh(OE.rock[r % OE.rock.length], MATS.oeMid); g.add(m); T.rocks.push(m); }
  for (const z of [-6.4, 3.4]) { const b = new THREE.Mesh(OE.bank, MATS.oeMid); b.position.set(0, -1.36, z); g.add(b); T.banks.push(b); }
  T.fence = new THREE.Mesh(OE.fence, MATS.oeMid); T.fence.position.set(0, -1.36, 10.5); g.add(T.fence); T.post = new THREE.Mesh(OE.hmPost, MATS.oeMid); T.post.position.set(0, -1.36, 3.7); g.add(T.post); T.sig = new THREE.Mesh(OE.signal, MATS.oeMid); T.sig.position.set(32, -1.36, 4.1); g.add(T.sig);
  T.xing = new THREE.Group(); g.add(T.xing); T.road = [-1, 1].map(sd => { const rg = new THREE.BufferGeometry(), n = 26, P = new Float32Array(n * 4 * 3), C = new Float32Array(n * 4 * 3), I = [];
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < 3; i++) { const a = j * 4 + i, b = a + 1, c = a + 4, d = c + 1; if (sd > 0) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); }
    for (let j = 0; j < n; j++) for (let i = 0; i < 4; i++) C.set(i === 1 || i === 2 ? oeMixS(0x9e968a, 0xd8d2c8, 0.3) : oeMixS(0xcfc8bc, 0xf0f2f4, 0.4), (j * 4 + i) * 3);
    rg.setAttribute('position', new THREE.BufferAttribute(P, 3)); rg.setAttribute('color', new THREE.BufferAttribute(C, 3)); rg.setIndex(I); const m = new THREE.Mesh(rg, MATS.oeTer); m.frustumCulled = false; T.xing.add(m); return { g: rg, sd }; });
  T.xparts = new THREE.Mesh(OE.xingG, MATS.oeMid); T.xing.add(T.xparts); T.xlit = new THREE.Mesh(OE.xingLit, MATS.chaletLit); T.xing.add(T.xlit);
  OE.near.push(T); return T; }
function oeFillXing(T, G0) { for (const R0 of T.road) { const p = R0.g.attributes.position; for (let j = 0; j < 26; j++) { const za = 2.2 + Math.pow(j / 25, 1.5) * 118; [-2.2, -0.7, 0.7, 2.2].forEach((x, i) => p.setXYZ(j * 4 + i, x, oeH(G0 + x, za, R0.sd) + (za < 6.5 ? 0.04 : 0.1), R0.sd * za)); } p.needsUpdate = true; R0.g.computeVertexNormals(); R0.g.computeBoundingSphere(); }
  T.xparts.position.y = oeH(G0, 8, -1) + 1.36; T.xlit.position.y = T.xparts.position.y; }
function oeFillNear(T, G0) { T.G0 = G0; const ty = oeSeg(Math.floor(G0 / OE_SEG)), deep = [-50, 0, 50].some(dx => oeH(G0 + dx, 4, -1) < -3.2);
  T.poles.forEach((p, i) => { p.visible = oeH(G0 + (i ? 25 : -25), 4.9, 1) > -2.6; }); T.wires.visible = T.poles[0].visible && T.poles[1].visible; T.banks.forEach(b => { b.visible = !deep; }); T.fence.visible = !deep && ty === 'valley' && rnd() < 0.5; T.sig.visible = !deep && rnd() < 0.08; T.post.visible = !deep;
  const xing = OE.forceXing ? Math.abs(G0 - OE.s) < 60 : ty === 'valley' && !deep && rnd() < 0.22; T.xing.visible = xing; if (xing) oeFillXing(T, G0);
  oePlant(T.ims, (lx, za, sd) => (xing && (Math.abs(lx) < 6 || (sd < 0 && Math.abs(lx + 9) < 6 && Math.abs(za - 14) < 6))) || (oeInGallery(G0 + lx) && za < (sd > 0 ? 13 : 9)), G0, 420, sd => sd < 0 ? rnd(8.5, 62) : rnd(7.5, 62), 1.3, true);
  for (const m of T.rocks) { const sd = rnd() < 0.5 ? -1 : 1, lx = rnd(-50, 50), za = rnd(7.5, 30); m.position.set(lx, oeH(G0 + lx, za, sd) - 0.3, sd * za); m.rotation.y = rnd(TAU); const sc = rnd(0.6, 1.8); m.scale.set(sc, sc * rnd(0.6, 1), sc); m.visible = oeSeg(Math.floor((G0 + lx) / OE_SEG)) !== 'lake' || sd > 0; } }
// ---------- set pieces: viaduct and tunnel ----------
function oeBuildViaduct(k) { const V = OE.via, G0 = k * OE_SEG; if (V.mesh) { V.g.remove(V.mesh); V.mesh.geometry.dispose(); } V.k = k;
  const parts = [], a0 = G0 + 0.12 * OE_SEG, a1 = G0 + 0.88 * OE_SEG, span = 24, top = -4.7, r = 10.3, yc = top - r - 1.4, L = a1 - a0;
  { const d = boxF(L + 24, 3.3, 9.6); d.translate((a0 + a1) / 2 - G0, -3.05, -0.6); parts.push(d); for (const z of [-5.35, 4.15]) { const pp = boxF(L + 24, 1.15, 0.5); pp.translate((a0 + a1) / 2 - G0, -1.1, z); parts.push(pp); } }
  for (let gx = a0; gx < a1; gx += span) { const cx = gx + span / 2 - G0, sh = new THREE.Shape(); sh.moveTo(-span / 2, yc); sh.lineTo(-span / 2, top); sh.lineTo(span / 2, top); sh.lineTo(span / 2, yc); sh.lineTo(r, yc); sh.absarc(0, yc, r, 0, PI, false); sh.lineTo(-span / 2, yc);
    const ex = new THREE.ExtrudeGeometry(sh, { depth: 8.6, bevelEnabled: false, curveSegments: 14 }); ex.translate(cx, 0, -4.9); parts.push(ex.toNonIndexed());
    for (const px of [gx, gx + span]) { const yb = Math.min(oeH(px, 0, -1), oeH(px, 4, 1)) - 2, h = yc - yb; if (h > 0.5) { const p = boxF(3.4, h, 8.6); p.translate(px - G0, yb + h / 2, -0.6); parts.push(p.index ? p.toNonIndexed() : p); } } }
  const geo = mergeGeos(parts.map(p => p.index ? p.toNonIndexed() : p)); V.mesh = new THREE.Mesh(geo, MATS.stoneV); V.g.add(V.mesh); }
function oeNextTunnel(from) { const k0 = Math.ceil(from / OE_SEG); for (let k = k0; k < k0 + 80; k++) if (oeSeg(k) === 'cliff') return k * OE_SEG + 100; return from + 4000; }
function oeTunnel() { const g = new THREE.Group(), L = 240, y0 = -1.36;
  const tube = new THREE.Mesh(new THREE.BoxGeometry(L, 6.6, 7.2), MATS.tunIn); tube.position.set(L / 2, y0 + 3.3, 0); g.add(tube);
  const hg = new THREE.CylinderGeometry(1, 1, L, 30, 6, true); hg.rotateZ(PI / 2); hg.scale(1, 25, 40); lumpy(hg, 0.18, 0.06, 41); vcolor(hg, (px, py, pz) => py > 9 ? oeMixS(0xf2f5f9, 0x14261b, 0.4 + 0.3 * Math.sin(px * 0.3 + pz * 0.2)) : oeMixS(0x5a554e, 0xe8eef4, 0.3)); const hill = new THREE.Mesh(hg, MATS.oeMid); hill.position.set(L / 2, y0, 0); g.add(hill);
  for (const e of [0, L]) { const sh = new THREE.Shape(); sh.moveTo(-40, 0); sh.lineTo(40, 0); sh.lineTo(40, 25); sh.lineTo(-40, 25); sh.lineTo(-40, 0); const hole = new THREE.Path(); hole.moveTo(-3.6, 0); hole.lineTo(3.6, 0); hole.lineTo(3.6, 3.0); hole.absarc(0, 3.0, 3.6, 0, PI, false); hole.lineTo(-3.6, 0); sh.holes.push(hole);
    const pg = new THREE.ShapeGeometry(sh, 12); pg.rotateY(PI / 2); const pm = new THREE.Mesh(pg, MATS.portalM); pm.position.set(e, y0, 0); g.add(pm);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.1, 0.5, 6, 16, PI), MATS.portalM); ring.rotation.y = PI / 2; ring.position.set(e + (e ? 0.3 : -0.3), y0 + 3.0, 0); g.add(ring);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(3, 0.8, 80), MATS.oeMid); vcolor(cap.geometry, () => lin(0xf4f6fa)); cap.position.set(e, y0 + 25.2, 0); g.add(cap); }
  for (let x = 20; x < L; x += 40) { const lp = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.1), MATS.chaletLit); lp.position.set(x, y0 + 3.4, -3.55); g.add(lp); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); OE.root.add(g); OE.tun = { g, L };
  const gm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uK; varying vec3 vP; void main(){ float bx = abs(fract((vP.x + 7.35) / 2.1 + 0.5) - 0.5) * 2.1; float a = (1.0 - smoothstep(0.45, 0.75, bx)) * (1.0 - smoothstep(0.35, 1.0, abs(vP.y - 0.4))) * 0.4 * uK; gl_FragColor = vec4(vec3(1.0, 0.7, 0.4) * a, 1.0); }' });
  OE.glowU = gm.uniforms.uK; for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(19.2, 2.4), gm); p.rotation.y = s < 0 ? 0 : PI; p.position.set(0, 0.4, s * 3.5); p.renderOrder = 3; scene.add(p); } }
// ---------- building the world, and moving it ----------
function oeWorld() {
  OE.root = new THREE.Group(); scene.add(OE.root);
  TEX.oeFrond = oeFrondTex(); if (!OE.mbU) OE.mbU = { uMB: { value: new THREE.Vector3() }, uMBRes: { value: new THREE.Vector2(1, 1) }, uBalMB: { value: 0 } };
  oeMBMat(stdMat('oeLeaf', { map: TEX.oeFrond, color: 0xb4d2bc, alphaTest: 0.38, side: THREE.DoubleSide, vertexColors: true, roughness: 0.85, tile: 1, cast: false }, Object.assign({ noWet: true, key: 'olf2', extraUniforms: Object.assign({ uHazeMul: OE.hz.leaf }, OE.mbU) }, OE_MB)), 0.38);
  OE.tree = OE_VAR.map((v, i) => oeTreeGeo(v.k, 17 + i * 31)); TEX.oeImp = oeBake(OE.tree); OE.star = OE_VAR.map((v, i) => oeStarGeo(i));
  oeMBMat(stdMat('oeImp', { map: TEX.oeImp, color: 0xb4d2bc, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.9, tile: 1, cast: false }, Object.assign({ noWet: true, key: 'oim2', extraUniforms: Object.assign({ uHazeMul: OE.hz.imp }, OE.mbU) }, OE_MB)), 0.3);
  OE.chalet = oeChaletGeo(); OE.chaletWin = oeChaletWinGeo(); OE.church = oeChurchGeo(); OE.smokeG = new THREE.PlaneGeometry(2.6, 8); OE.smokeG.translate(0, 4, 0);
  OE.smokeM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: SHU.uTime }, vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform float uT; varying vec2 vUv; varying vec3 vW; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); } void main(){ float y = vUv.y, x = vUv.x - 0.5 - 0.25 * y * y + 0.06 * sin(y * 7.0 + uT * 0.8 + vW.z); float w = 0.06 + 0.3 * y; float tx = n(vec2(vUv.x * 3.0 + vW.z, y * 4.0 - uT * 0.35)) * 0.6 + n(vec2(vUv.x * 7.0, y * 9.0 - uT * 0.6)) * 0.4; float a = exp(-x * x / (w * w)) * smoothstep(0.0, 0.08, y) * (1.0 - smoothstep(0.35, 1.0, y)) * smoothstep(0.3, 0.7, tx) * 0.42; gl_FragColor = vec4(vec3(0.82, 0.84, 0.88), a); }' });
  OE.rock = [1, 2, 3].map(s => { const g = lumpy(ellG(1.6, 1.0, 1.3, 10, 7), 0.35, 0.8, s); vcolor(g, (px, py) => py > 0.35 ? lin(0xf0f4f8) : oeMixS(0x4a4642, 0x6a645c, 0.5 + 0.5 * Math.sin(px * 6))); return g; });
  { const P = []; const pc = new THREE.CylinderGeometry(0.1, 0.13, 7.6, 6); pc.translate(0, 3.8, 0); vcolor(pc, () => lin(0x3e3024)); P.push(pc); const arm = new THREE.BoxGeometry(0.1, 0.1, 1.4); arm.translate(0, 7.1, 0); vcolor(arm, () => lin(0x3e3024)); P.push(arm); for (const z of [-0.6, -0.2, 0.2, 0.6]) { const ins = new THREE.CylinderGeometry(0.04, 0.05, 0.14, 6); ins.translate(0, 7.24, z); vcolor(ins, () => lin(0x9ab0b8)); P.push(ins); } OE.pole = mergeGeos(P); }
  { const P = []; for (const z of [-0.6, -0.2, 0.2, 0.6]) for (const x0 of [-25, 25]) { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x0, 5.95, 4.9 + z), new THREE.Vector3(x0 + 25, 5.1, 4.9 + z), new THREE.Vector3(x0 + 50, 5.95, 4.9 + z)); const tg = new THREE.TubeGeometry(c, 10, 0.012, 3, false); vcolor(tg, () => lin(0x1a1a1a)); P.push(tg); } OE.wires = mergeGeos(P); }
  { const g = lumpy(ellG(52, 0.7, 1.6, 20, 6), 0.3, 0.6, 5); vcolor(g, () => lin(0xf0f4f8)); OE.bank = g; }
  { const P = []; for (let x = -50; x <= 50; x += 2.5) { const p = new THREE.BoxGeometry(0.1, 1.6, 0.1); p.translate(x, 0.8, 0); vcolor(p, () => lin(0x3a2a1e)); P.push(p); } for (const y of [0.5, 0.95, 1.4]) { const r = new THREE.BoxGeometry(100, 0.14, 0.04); r.translate(0, y, 0.06); vcolor(r, (px, py) => py > 1.45 ? lin(0xf2f5f9) : lin(0x4a3424)); P.push(r); } OE.fence = mergeGeos(P); }
  { const p = new THREE.BoxGeometry(0.14, 1.1, 0.14); p.translate(0, 0.55, 0); vcolor(p, (px, py) => py > 0.95 ? lin(0x1a1a1a) : lin(0xf0f0ec)); OE.hmPost = p; }
  { const P = []; const m = new THREE.CylinderGeometry(0.09, 0.12, 8, 6); m.translate(0, 4, 0); vcolor(m, () => lin(0x2a2a2c)); P.push(m); const a = new THREE.BoxGeometry(0.08, 0.32, 1.7); a.rotateX(-0.6); a.translate(0, 7.2, 0.7); vcolor(a, (px, py, pz) => Math.floor(pz * 2.5) % 2 ? lin(0xb02018) : lin(0xf0eee8)); P.push(a); const l = new THREE.BoxGeometry(0.3, 0.4, 0.2); l.translate(0, 6.6, 0); vcolor(l, () => lin(0x1a1a1a)); P.push(l); OE.signal = mergeGeos(P); }
  { const g = new THREE.PlaneGeometry(9000, 9000, 1, 1); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, MATS.snowM); m.position.y = -80; OE.root.add(m); }
  for (const [z, w] of [[0, 3.4], [-4.3, 3.0]]) { const g = new THREE.PlaneGeometry(1200, w); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 6, (p.getZ(i) + w / 2) / w); const m = new THREE.Mesh(g, MATS.ballastM); m.position.set(0, -1.33, z); OE.root.add(m); }
  for (const z of [-4.3 - 0.72, -4.3 + 0.72]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1200, 0.14, 0.08), MATS.silver); m.position.set(0, -1.24, z); OE.root.add(m); }
  oeMountains(-1); oeMountains(1);
  OE.villM = [0, 1, 2, 3, 4, 5].map(i => stdMat('chaletLitV' + i, { color: 0x2a2018, emissive: col(0xffb060), emissiveIntensity: 0, roughness: 0.5, tile: 1, cast: false }, { noWet: true }));
  oeCrossingGeo(); for (let k = 0; k < 8; k++) oeTile(k); for (let k = 0; k < 6; k++) oeNearTile(k); oeRefill();
  OE.via = { g: new THREE.Group(), k: null, mesh: null }; OE.root.add(OE.via.g); OE.via.g.visible = false;
  oeTunnel(); OE.tunS = OE.tunFix ? 90 : oeNextTunnel(OE.s + 1500); oeSnowInit(); oeOtherTrain(); oeTableSets(); oeCurtains(); oeGallery();
  OE.mistU = { uS: { value: 0 }, uK: { value: 0.15 } }; { const mm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: OE.mistU, vertexShader: 'varying vec3 vP; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform float uS; uniform float uK; varying vec3 vP; varying vec2 vUv;\n' + NOISE_P + 'void main(){ float n = vnP(vec2((vP.x + uS) * 0.003, vP.z * 0.01)) * 0.6 + vnP(vec2((vP.x + uS) * 0.011, vUv.y * 3.0)) * 0.4; float v = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.35, 1.0, vUv.y)); gl_FragColor = vec4(vec3(0.86, 0.89, 0.95), smoothstep(0.25, 0.75, n) * v * uK); }' });
    for (const [z, h] of [[-650, 50], [650, 50], [-1250, 90], [1250, 90]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(5000, h), mm); p.position.set(0, -1.36 + h * 0.4, z); if (z > 0) p.rotation.y = PI; p.renderOrder = 1; OE.root.add(p); } }
  const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: SHU.uTime }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uT; varying vec2 vUv;\n' + GLSL_STEAM + 'void main(){ gl_FragColor = vec4(vec3(0.95), steamA(vUv, uT) * 0.7); }' });
  OE.steamM = OE.steam.map(p => { const g = new THREE.PlaneGeometry(0.2, 0.4); g.translate(0, 0.2, 0); const m = new THREE.Mesh(g, sm); m.position.set(p[0], p[1], p[2]); m.renderOrder = 4; scene.add(m); return m; });
  { const phi = LAT * DEG, dec = -23.44 * DEG * Math.cos(TAU / 365 * ((ENV.doy || LOC.doy) + 10)), e = 6 * DEG, cH = (Math.sin(e) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)), Hh = Math.acos(clamp(cH, -1, 1)), A = (Math.atan2(Math.sin(Hh), Math.cos(Hh) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi)) / DEG + 540) % 360;
    OE.bear0 = ((A - 30) % 360 + 360) % 360; SEA_BEARING = OE.bear0; }
}
function oeApplyQ(T) { T.ims.forEach((im, v) => { im.count = Math.max(1, Math.floor(OE_VAR[v].mid * OE.q)); }); }
function oeSnowInit() { const N = 15000, pos = new Float32Array(N * 3), ph = new Float32Array(N);
  for (let i = 0; i < N; i++) { const far = i > 12000, sd = Math.random() < 0.5 ? -1 : 1; pos[i * 3] = rnd(-60, 60); pos[i * 3 + 1] = rnd(-1.4, 14); pos[i * 3 + 2] = sd * (far ? rnd(14, 60) : 1.9 + Math.pow(Math.random(), 1.8) * 12); ph[i] = Math.random() * 100; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
  OE.snowU = { uOff: { value: new THREE.Vector3() }, uT: SHU.uTime, uK: { value: 0 }, uB: { value: 1 }, uNight: { value: 0 }, uPR: { value: 600 } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: OE.snowU,
    vertexShader: 'attribute float aPh; uniform vec3 uOff; uniform float uT; uniform float uPR; varying float vA; varying float vZ; void main(){ vec3 p = position + uOff; p.x = mod(p.x + 60.0, 120.0) - 60.0; p.y = mod(p.y + 1.4, 15.4) - 1.4; p += vec3(sin(uT * 1.7 + aPh) * 0.35, sin(uT * 2.3 + aPh * 1.3) * 0.25, sin(uT * 1.1 + aPh * 0.7) * 0.4); vZ = abs(p.z); vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; float d = -mv.z; gl_PointSize = clamp(0.15 * uPR / d, 2.5, 48.0); vA = smoothstep(0.3, 1.2, d) * (1.0 - smoothstep(40.0, 70.0, d)); }',
    fragmentShader: 'uniform float uK; uniform float uB; uniform float uNight; varying float vA; varying float vZ; void main(){ vec2 c = gl_PointCoord - 0.5; float e = c.x * c.x / 0.25 + c.y * c.y / 0.028; if (e > 1.0) discard; float a = min(1.0, (1.0 - e) * 1.3) * vA * uK; vec3 col = vec3(1.0, 1.02, 1.06) * uB + vec3(1.0, 0.75, 0.45) * uNight * (1.0 - smoothstep(2.0, 5.0, vZ)) * 0.9; gl_FragColor = vec4(col, a); }' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = -1; pts.visible = false; OE.root.add(pts); OE.snowPts = pts;
  OE.domeU = { uK: { value: 0 }, uC: { value: new THREE.Color() } };
  const dm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, uniforms: OE.domeU, vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uK; uniform vec3 uC; varying vec3 vD; void main(){ float a = uK * mix(0.97, 0.84, smoothstep(0.0, 0.6, vD.y)); gl_FragColor = vec4(uC * (1.0 + 0.08 * (1.0 - abs(vD.y))), a); }' });
  OE.dome = new THREE.Mesh(new THREE.SphereGeometry(650, 24, 16), dm); OE.dome.renderOrder = -2; OE.dome.frustumCulled = false; OE.dome.visible = false; scene.add(OE.dome);
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d');
  for (const [cx, cy] of [[0, 0], [256, 0], [0, 256], [256, 256]]) { const gr = x.createRadialGradient(cx, cy, 0, cx, cy, 150); gr.addColorStop(0, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); }
  const crystal = (px, py, a, len, w) => { if (len < 4) return; const ex = px + Math.cos(a) * len, ey = py + Math.sin(a) * len; x.strokeStyle = 'rgba(255,255,255,' + (0.18 + 0.25 * Math.random()) + ')'; x.lineWidth = w * 0.7; x.beginPath(); x.moveTo(px, py); x.lineTo(ex, ey); x.stroke(); for (let k = 1; k < 4; k++) { const t = k / 4, bx = px + (ex - px) * t, by = py + (ey - py) * t; crystal(bx, by, a + (k % 2 ? 0.9 : -0.9), len * 0.42, w * 0.7); } };
  for (let i = 0; i < 140; i++) { const side = i % 4, t = Math.random() * 256, [px, py, a] = side === 0 ? [t, 0, PI / 2] : side === 1 ? [t, 256, -PI / 2] : side === 2 ? [0, t, 0] : [256, t, PI]; crystal(px, py, a + (Math.random() - 0.5) * 0.9, 12 + Math.random() * 30, 1.4); }
  const ft = canvasTex(cv); const fm = new THREE.MeshBasicMaterial({ map: ft, transparent: true, opacity: 0, depthWrite: false, color: 0xe2eaf2 }); const parts = [];
  for (const sd of [-1, 1]) for (const xc of BAYS) { const pg = new THREE.PlaneGeometry(1.16, 0.96); if (sd > 0) pg.rotateY(PI); pg.translate(xc, 1.38, sd * 1.447); parts.push(pg); }
  const fmesh = new THREE.Mesh(mergeGeos(parts), fm); fmesh.renderOrder = 5; fmesh.visible = false; scene.add(fmesh); OE.frostM = fm; OE.frostMesh = fmesh; }
function oeCrossingGeo() { const P = [], L = [], B = (w, h, d, x, y, z, c, arr) => { const b = new THREE.BoxGeometry(w, h, d); b.translate(x, y, z); vcolor(b, typeof c === 'function' ? c : () => lin(c)); (arr || P).push(b); }, y0 = -1.36;
  for (const sd of [-1, 1]) { const z = sd * 7.6; B(0.16, 1.3, 0.16, 2.9, y0 + 0.65, z, 0xf0eee8); B(5.4, 0.12, 0.1, 0.3, y0 + 1.05, z, (px) => Math.floor(px * 1.4 + 9) % 2 ? lin(0xb4201a) : lin(0xf2f0ea)); B(0.4, 0.35, 0.3, 2.9, y0 + 1.05, z, 0x2a2a2a); }
  B(3.4, 2.5, 3.0, -9, y0 + 1.25, -14, 0x5a3c26); for (const s of [-1, 1]) { const r = new THREE.BoxGeometry(4.2, 0.35, 2.2); r.rotateX(s * 0.55); r.translate(-9, y0 + 2.95, -14 + s * 0.9); vcolor(r, (px, py) => py > y0 + 3.0 ? lin(0xf4f6fa) : lin(0x2a1c12)); P.push(r); }
  B(0.1, 3.2, 0.1, -6.6, y0 + 1.6, -11.5, 0x1e1e1e); B(4.4, 0.08, 3.2, 0, -1.3, -4.3, 0x3a2c22); B(0.9, 0.8, 0.08, -9, y0 + 1.4, -12.46, 0x101010, L); B(0.22, 0.3, 0.22, -6.6, y0 + 3.25, -11.5, 0x101010, L);
  OE.xingG = mergeGeos(P); OE.xingLit = mergeGeos(L); }
function oeOtherTrain() { const g = new THREE.Group(), P = [], W = [], snow = 0xf2f5f9, dk = 0x1c1a18, brown = 0x4a3020, B = (w, h, d, x, y, z, c, arr) => { const b = new THREE.BoxGeometry(w, h, d); b.translate(x, y, z); vcolor(b, () => lin(c)); arr.push(b); }, wheel = (r, x, y, arr) => { const w = new THREE.CylinderGeometry(r, r, 2.7, 12); w.rotateX(PI / 2); w.translate(x, y, 0); vcolor(w, () => lin(0x141414)); arr.push(w); };
  for (const hx of [2.9, 17.7]) { B(5.2, 1.7, 2.6, hx, 0.15, 0, brown, P); B(5.2, 0.22, 2.5, hx, 1.1, 0, snow, P); }
  B(9.6, 2.9, 3.0, 10.3, 0.8, 0, brown, P); B(9.6, 0.22, 2.9, 10.3, 2.35, 0, snow, P); B(20.3, 0.5, 2.7, 10.3, -0.95, 0, dk, P); B(18.6, 0.1, 0.06, 10.3, -0.72, 1.4, 0x8a3a20, P);
  for (let i = 0; i < 8; i++) wheel(0.62, 1.6 + i * 2.4 + (i > 3 ? 1.6 : 0), -0.9, P);
  for (const x of [8.0, 12.6]) { const pf = new THREE.BoxGeometry(0.06, 1.3, 1.6); pf.rotateZ(0.65); pf.translate(x, 3.0, 0); vcolor(pf, () => lin(0x222222)); P.push(pf); }
  for (const x of [6.4, 8.4, 12.2, 14.2]) { B(1.1, 0.8, 0.06, x, 1.45, 1.52, 0x111111, W); B(1.24, 0.94, 0.04, x, 1.45, 1.505, 0x8a7a58, P); } B(0.06, 0.9, 1.4, 5.47, 1.45, 0, 0x111111, W);
  for (const hx of [2.9, 17.7]) for (let q = 0; q < 6; q++) B(0.08, 0.9, 0.03, hx - 2 + q * 0.8, 0.2, 1.31, 0x2a1c12, P); for (const [ly, lz] of [[0.35, -0.9], [0.35, 0.9], [1.0, 0]]) B(0.08, 0.22, 0.22, 0.27, ly, lz, 0x101010, W);
  g.add(new THREE.Mesh(mergeGeos(P), MATS.oeMid)); g.add(new THREE.Mesh(mergeGeos(W), MATS.chaletLit)); const coaches = [];
  for (let k = 0; k < 7; k++) { const x0 = 21 + k * 19.2, CP = [], CW = []; B(18.6, 2.6, 2.9, x0 + 9.3, 0.6, 0, k === 3 ? 0x6a2a24 : 0x2c4632, CP); B(18.6, 0.35, 2.7, x0 + 9.3, 2.05, 0, 0x3a3a3a, CP); B(18.4, 0.18, 2.5, x0 + 9.3, 2.3, 0, snow, CP); B(18.6, 0.6, 2.4, x0 + 9.3, -0.95, 0, dk, CP);
    for (const bx of [3, 15.6]) for (const dx of [-1, 1]) wheel(0.45, x0 + bx + dx, -1.0, CP);
    for (let i = 0; i < 8; i++) { const wx = x0 + 2.5 + i * 1.95; B(0.95, 0.8, 0.06, wx, 0.95, 1.47, 0x101010, CW); B(1.08, 0.93, 0.04, wx, 0.95, 1.455, 0x9a8a62, CP); if (i < 7) B(0.04, 2.1, 0.03, wx + 0.975, 0.6, 1.462, 0x1c2c20, CP); }
    B(18.6, 0.09, 0.03, x0 + 9.3, 0.46, 1.462, 0xd8cfae, CP); for (const dxp of [0.85, 17.75]) { B(0.9, 2.1, 0.035, x0 + dxp, 0.55, 1.465, 0x22382a, CP); B(0.5, 0.55, 0.05, x0 + dxp, 1.1, 1.48, 0x101010, CW); B(0.04, 0.28, 0.05, x0 + dxp + 0.3, 0.6, 1.49, 0xc8a050, CP); }
    B(0.6, 2.2, 2.0, x0 - 0.3, 0.6, 0, 0x151515, CP);
    const cm = new THREE.Mesh(mergeGeos(CP), MATS.oeMid); cm.add(new THREE.Mesh(mergeGeos(CW), MATS.chaletLit)); g.add(cm); coaches.push(cm); }
  g.position.set(5000, 0.28, -4.3); g.visible = false; OE.root.add(g); OE.other = { g, coaches, on: false, L: 160, horned: false, fixed: false }; OE.otherT = 75; }
function oeOtherAt(x) { const o = OE.other; o.on = true; o.fixed = true; o.horned = true; o.g.visible = true; o.g.position.x = x; o.coaches.forEach(c => { c.visible = true; }); o.L = 21 + 7 * 19.2; }   // test hook
function oeHorn(t0, x, y, z, vol, lp) { if (!SND.ctx) return; const c = SND.ctx, pn = sndPanner(x, y, z, 60), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; const g = c.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.08); g.gain.setValueAtTime(vol, t0 + 1.1); g.gain.exponentialRampToValueAtTime(0.0008, t0 + 1.7); f.connect(g); g.connect(pn); pn.connect(SND.amb);
  for (const fr of [370, 466]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(fr, t0); o.frequency.linearRampToValueAtTime(fr * 0.965, t0 + 1.7); o.connect(f); o.start(t0); o.stop(t0 + 1.8); } }
function oeM(grp, geo, mat, x, y, z, rx, ry, rz) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = true; m.receiveShadow = true; grp.add(m); return m; }
function oeRodM(grp, a, b, r, mat) { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); grp.add(m); return m; }
function oeGlowTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,220,160,0.55)'); gr.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return canvasTex(c); }
function oeTableSets() { const top = 0.775, C = new THREE.Group(), A = new THREE.Group(), D = new THREE.Group(), Br = MATS.brass, GL = [[0, 0], [0.032, 0], [0.032, 0.004], [0.004, 0.01], [0.004, 0.09], [0.02, 0.1], [0.036, 0.13], [0.036, 0.17], [0.033, 0.17], [0.033, 0.13], [0.018, 0.103], [0, 0.1]];
  const cupM = photoHas('cup') && photoHas('teapot') ? photoMat('teapot', PHM.data.teapot.mats[0]) : null;   // scanned porcelain (Poly Haven)
  if (cupM) { oeM(C, modelGeo('saucer', 0, 0), cupM, 0.76, top, -0.82); oeM(C, modelGeo('cup', 0, 0), cupM, 0.76, top + 0.0045, -0.82, 0, 1.9, 0); oeM(C, modelGeo('teapot', 0, 0), cupM, 1.28, top, -0.8, 0, -1.9, 0); const cr = new THREE.CircleGeometry(0.0455, 24); cr.rotateX(-PI / 2); oeM(C, cr, MATS.coffeeL, 0.76, top + 0.056, -0.82); }
  else { oeM(C, latheG([[0, 0], [0.065, 0], [0.072, 0.01], [0.066, 0.012], [0.055, 0.005], [0, 0.005]], 22), MATS.porcelainO, 0.76, top, -0.82); oeM(C, new THREE.TorusGeometry(0.068, 0.002, 4, 24), MATS.goldRim, 0.76, top + 0.011, -0.82, PI / 2);
  oeM(C, latheG([[0, 0], [0.024, 0], [0.033, 0.028], [0.036, 0.056], [0.033, 0.056], [0.03, 0.03], [0.022, 0.006], [0, 0.006]], 20), MATS.porcelainO, 0.76, top + 0.008, -0.82); oeM(C, new THREE.TorusGeometry(0.0345, 0.0018, 4, 22), MATS.goldRim, 0.76, top + 0.064, -0.82, PI / 2);
  oeM(C, new THREE.TorusGeometry(0.014, 0.004, 6, 10, PI * 1.3), MATS.porcelainO, 0.76, top + 0.04, -0.78, 0, PI / 2, -0.5); { const cr = new THREE.CircleGeometry(0.031, 20); cr.rotateX(-PI / 2); oeM(C, cr, MATS.coffeeL, 0.76, top + 0.058, -0.82); } }
  oeM(C, new THREE.BoxGeometry(0.1, 0.004, 0.012), MATS.silver, 0.72, top + 0.013, -0.75, 0, 0.6, 0);
  if (!cupM) { oeM(C, latheG([[0, 0], [0.05, 0], [0.058, 0.02], [0.062, 0.09], [0.05, 0.15], [0.03, 0.18], [0.032, 0.19], [0.012, 0.2], [0.014, 0.22], [0, 0.225]], 20), MATS.silver, 1.3, top, -0.78); oeRodM(C, [1.25, top + 0.08, -0.78], [1.18, top + 0.15, -0.78], 0.008, MATS.silver); oeM(C, new THREE.TorusGeometry(0.045, 0.006, 6, 14, PI), MATS.silver, 1.36, top + 0.1, -0.78, 0, 0, -PI / 2); }
  oeM(A, latheG([[0, 0], [0.034, 0], [0.034, 0.004], [0.004, 0.012], [0.004, 0.088], [0.05, 0.1], [0.058, 0.124], [0.055, 0.124], [0.046, 0.104], [0.004, 0.096], [0, 0.096]], 20), MATS.crystal, 0.78, top + 0.003, -0.8); { const lq = new THREE.CircleGeometry(0.05, 20); lq.rotateX(-PI / 2); oeM(A, lq, MATS.champL, 0.78, top + 0.118, -0.8); }
  oeM(A, new THREE.BoxGeometry(0.1, 0.003, 0.1), MATS.linen, 0.78, top + 0.0015, -0.8, 0, 0.3, 0); oeM(A, latheG([[0, 0], [0.05, 0], [0.065, 0.02], [0.062, 0.022], [0.045, 0.006], [0, 0.006]], 20), MATS.silver, 0.98, top, -1.04);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.012 + (i % 3) * 0.012; oeM(A, ellG(0.011, 0.006, 0.007, 6, 4), MATS.almond, 0.98 + Math.cos(a) * r, top + 0.013, -1.04 + Math.sin(a) * r, 0, a, 0); }
  oeM(D, latheG([[0, 0.004], [0.06, 0.004], [0.075, 0.018], [0.12, 0.022], [0.125, 0.026], [0.118, 0.026], [0.072, 0.024], [0.058, 0.012], [0, 0.012]], 24), MATS.porcelainO, 0.74, top, -0.86); oeM(D, new THREE.TorusGeometry(0.121, 0.0022, 4, 28), MATS.goldRim, 0.74, top + 0.026, -0.86, PI / 2);
  { const cs = new THREE.CircleGeometry(0.058, 22); cs.rotateX(-PI / 2); oeM(D, cs, MATS.consomme, 0.74, top + 0.017, -0.86); } oeM(D, new THREE.BoxGeometry(0.16, 0.004, 0.012), MATS.silver, 0.74, top + 0.03, -0.7, 0, 0.2, 0); oeM(D, ellG(0.02, 0.005, 0.014, 8, 4), MATS.silver, 0.82, top + 0.031, -0.68);
  oeM(D, latheG(GL, 16), MATS.crystal, 0.95, top, -0.64); oeM(D, new THREE.CylinderGeometry(0.027, 0.02, 0.028, 16), MATS.wineL, 0.95, top + 0.116, -0.64);
  const candle = (grp, x, z) => { oeM(grp, latheG([[0, 0], [0.04, 0], [0.04, 0.008], [0.012, 0.02], [0.01, 0.1], [0.022, 0.11], [0.02, 0.118], [0, 0.118]], 14), Br, x, top, z); oeM(grp, new THREE.CylinderGeometry(0.011, 0.011, 0.12, 10), MATS.wax, x, top + 0.178, z); };
  candle(D, 1.02, -0.98); const fl = new THREE.Mesh(ellG(0.007, 0.018, 0.007, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd890 })); fl.position.set(1.02, top + 0.252, -0.98); D.add(fl); OE.flame = fl;
  const glowM = new THREE.SpriteMaterial({ map: oeGlowTex(), color: 0xffb060, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }); const sp = new THREE.Sprite(glowM); sp.scale.set(0.16, 0.16, 1); sp.position.copy(fl.position); D.add(sp);
  OE.candleL = new THREE.PointLight(0xffa850, 0, 2.6, 2); OE.candleL.position.set(1.02, top + 0.3, -0.98); scene.add(OE.candleL);
  const O = new THREE.Group(), FP = []; for (const xc of BAYS) { if (xc !== 1.05) { candle(O, xc + 0.06, -1.05); FP.push(xc + 0.06, top + 0.252, -1.05); } if (xc !== -7.35) { candle(O, xc, 1.12); FP.push(xc, top + 0.252, 1.12); } }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(FP, 3)); O.add(new THREE.Points(fg, new THREE.PointsMaterial({ map: glowM.map, color: 0xffb060, size: 0.16, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); O.add(new THREE.Points(fg, new THREE.PointsMaterial({ color: 0xfff0c0, size: 0.02, transparent: true, depthWrite: false })));
  for (const g of [C, A, D, O]) scene.add(g); OE.sets = [C, A, D]; OE.others = O; oeSetTable(0); }
function oeSetTable(st) { OE.setState = st; OE.setWait = 0; OE.sets.forEach((g, i) => { g.visible = i === st; }); OE.others.visible = st === 2; if (OE.steamM) OE.steamM.forEach(m => { m.visible = st === 0; }); }
function oeCurtains() { OE.curt = []; for (const s of [-1, 1]) for (const xc of BAYS) { const g = new THREE.PlaneGeometry(1.36, 1.02, 28, 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 1.36 + 0.5, v = p.getY(i) / 1.02 + 0.5; p.setXYZ(i, xc + (u - 0.5) * 1.36, 0.88 + v * 1.02, s * (1.3 + 0.022 * Math.sin(u * PI * 24) - 0.01 * v)); }
    g.computeVertexNormals(); const m = new THREE.Mesh(g, MATS.curtainV); m.visible = false; m.castShadow = true; scene.add(m); OE.curt.push(m); } }
function oeGallery() { const P = [], Sn = [], L = 220, y0 = -1.36; const B = (w, h, d, x, y, z, arr) => { const b = boxF(w, h, d); b.translate(x, y, z); arr.push(b.index ? b.toNonIndexed() : b); };
  B(L, 0.8, 14.2, L / 2, 5.4, 0.5, P); B(L, 7.4, 0.9, L / 2, 1.3, 7.65, P); B(L, 0.7, 0.9, L / 2, 4.65, -6.2, P); for (let x = 2; x < L; x += 7) B(0.9, 6.9, 0.9, x, 1.55, -6.2, P); B(L, 0.25, 14.4, L / 2, 5.93, 0.5, Sn);
  const g = new THREE.Group(), st = new THREE.Mesh(mergeGeos(P), MATS.stoneV), sn = new THREE.Mesh(mergeGeos(Sn), MATS.oeMid); vcolor(sn.geometry, () => lin(0xf2f5f9)); g.add(st); g.add(sn); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.visible = false; OE.root.add(g); OE.gal = g; }
function oeInGallery(G) { const k = Math.floor(G / OE_SEG), t = G - k * OE_SEG; return oeSeg(k) === 'shelf' && t > 105 && t < 345; }
function oeRefill() { const s = OE.s; for (const T of OE.tiles) { T.job = null; const x = ((T.k * 300 - s) % 2400 + 2400) % 2400 - 1200; oeFillTile(T, x + s); T.lastX = x; T.g.position.x = x; } for (const T of OE.near) { const x = ((T.k * 100 - s) % 600 + 600) % 600 - 300; oeFillNear(T, x + s); T.lastX = x; T.g.position.x = x; } }
function oeJump(g) { OE.V = 0; OE.s = g; oeRefill(); if (OE.via) OE.via.k = null; }   // test hook: stand still at route distance g
function oeUpdate(dt) {
  OE.t += dt; OE.s += OE.V * dt; const s = OE.s; OE.scrollU.value = s;
  if (OE.mbU) { OE.mbU.uMB.value.set(-OE.V * Math.min(dt, 1 / 30), 0, 0); OE.mbU.uBalMB.value = OE.V * Math.min(dt, 1 / 30) / 6;
    const xc = XR.on && renderer.xr.isPresenting ? renderer.xr.getCamera(camera).cameras[0] : null; if (xc && xc.viewport && xc.viewport.z > 0) OE.mbU.uMBRes.value.set(xc.viewport.z, xc.viewport.w); else renderer.getDrawingBufferSize(OE.mbU.uMBRes.value); }
  if (!SCENV.QA && dt > 0 && dt < 0.5) { OE.ft = OE.ft * 0.97 + dt * 0.03; if (OE.t > 10 && OE.ft > (XR.on ? 1 / 64 : 1 / 26) && OE.q > 0.3 && OE.t - (OE.qT || 0) > 4) { OE.q = Math.max(0.3, OE.q - 0.15); OE.qT = OE.t; OE.ft = XR.on ? 1 / 72 : 1 / 40; OE.tiles.forEach(oeApplyQ); } }
  SHU.uCloud.value = Math.max(SHU.uCloud.value, 0.34); SHU.uCloudStreak.value = 0.85; SHU.uCloudOff.value.x += OE.V * dt * 0.00004;
  for (const m of OE.mtn) m.position.x = -(s % 12000);
  if (TEX.ballastT) TEX.ballastT.offset.x = (s / 6) % 1;
  for (const T of OE.tiles) { const x = ((T.k * 300 - s) % 2400 + 2400) % 2400 - 1200; if (T.lastX !== undefined && x > T.lastX + 100) { if (T.job) for (const _ of T.job); T.job = oeFillTileGen(T, x + s); } T.lastX = x; T.g.position.x = x; }
  { const t0 = performance.now(), budget = XR.on ? 2.5 : 4; for (const T of OE.tiles) while (T.job && performance.now() - t0 < budget) if (T.job.next().done) T.job = null; }
  for (const T of OE.near) { const x = ((T.k * 100 - s) % 600 + 600) % 600 - 300; if (T.lastX !== undefined && x > T.lastX + 50) oeFillNear(T, x + s); T.lastX = x; T.g.position.x = x; }
  if (OE.via) { let kg = null; for (let k = Math.floor((s - 700) / OE_SEG); k <= Math.floor((s + 1400) / OE_SEG); k++) if (oeSeg(k) === 'gorge') { kg = k; break; } if (kg !== null && OE.via.k !== kg) oeBuildViaduct(kg); OE.via.g.visible = kg !== null; if (kg !== null) OE.via.g.position.x = kg * OE_SEG - s; }
  if (OE.tun) { if (OE.tunFix) OE.tunS = s - 100; const X = OE.tunS - s; OE.tun.g.position.x = X; OE.tun.g.visible = X < 1500 && X + OE.tun.L > -600; if (X + OE.tun.L < -700) OE.tunS = oeNextTunnel(s + 3000); const cx = camera.position.x; OE.tunK = clamp((cx - X - 2) / 8, 0, 1) * clamp((X + OE.tun.L - cx - 2) / 8, 0, 1); }
  if (OE.root) { const mv = OE.V > 0 ? 1 : 0, t = OE.t; let b = 0; for (const xa of [7.85, 5.35, -5.35, -7.85]) { const d = ((s + xa) % 18.3 + 18.3) % 18.3; b += Math.exp(-d / 0.35); }
    OE.root.rotation.x = mv * (XR.on ? 0.5 : 1) * (0.0022 * Math.sin(t * 2.1 + Math.sin(t * 0.37) * 2) + 0.0011 * Math.sin(t * 3.7 + 1.2) + 0.0006 * b); OE.root.position.y = mv * 0.0035 * b; }
  if (OE.other) { const o = OE.other; if (!o.on && OE.t > OE.otherT && OE.V > 0) { const tx = OE.tunS - s; if (!(tx < 1700 && tx + 240 > -300)) { const n = 4 + Math.floor(rnd() * 4); o.coaches.forEach((c, i) => { c.visible = i < n; }); o.L = 21 + n * 19.2; o.on = true; o.horned = false; o.g.visible = true; o.g.position.x = 950; } else OE.otherT = OE.t + 20; }
    if (o.on && !o.fixed) { o.g.position.x -= (OE.V + 17) * dt; if (!o.horned && o.g.position.x < 420) { o.horned = true; if (SND.ctx) oeHorn(SND.ctx.currentTime + 0.05, o.g.position.x, 3, -4.3, 0.55, 2600); } if (o.g.position.x + o.L < -350) { o.on = false; o.g.visible = false; OE.otherT = OE.t + rnd(150, 270); } } }
  if (OE.tun) { const X = OE.tunS - s; if (!OE.tunHorn && X < 170 && X > 20 && OE.V > 0) { OE.tunHorn = true; if (SND.ctx) oeHorn(SND.ctx.currentTime + 0.05, 150, 3, 0, 0.4, 1500); } if (X > 400) OE.tunHorn = false; }
  if (OE.sets) { const hr = ENV.hour - SUNSET_H, want = hr < -1.0 ? 0 : hr < 0.15 ? 1 : 2; if (want !== OE.setState) { const tv = new THREE.Vector3(0.95, 0.85, -0.9).sub(camera.position).normalize(), fw = camera.getWorldDirection(new THREE.Vector3()); if (SCENV.QA || tv.dot(fw) < 0.55 || (OE.setWait && OE.t - OE.setWait > 90)) oeSetTable(want); else if (!OE.setWait) OE.setWait = OE.t; }
    const fk = 0.85 + 0.1 * Math.sin(OE.t * 13.1) + 0.06 * Math.sin(OE.t * 23.7 + 1.1); OE.candleL.intensity = OE.setState === 2 ? 0.75 * fk : 0; if (OE.flame) OE.flame.scale.y = 0.9 + 0.2 * fk; }
  if (OE.villM) { const dk = 1 - OE.dayK; OE.villM.forEach((m, i) => { const th = 0.12 + i * 0.13; m.emissiveIntensity = 1.6 * sstep(th, th + 0.06, dk); }); }
  if (OE.gal) { let kg = null; for (let k = Math.floor((s - 600) / OE_SEG); k <= Math.floor((s + 1200) / OE_SEG); k++) if (oeSeg(k) === 'shelf') { kg = k; break; } OE.gal.visible = kg !== null; if (kg !== null) OE.gal.position.x = kg * OE_SEG + 115 - s; }
  { let vk = 0; if (OE.via && OE.via.g.visible && OE.via.k !== null) { const a = OE.via.k * OE_SEG + 0.12 * OE_SEG - s, b = OE.via.k * OE_SEG + 0.88 * OE_SEG - s, cx = camera.position.x; vk = cx > a && cx < b ? 1 : 0; } OE.viaK = (OE.viaK || 0) + (vk - (OE.viaK || 0)) * Math.min(1, dt * 2); }
  SEA_BEARING = OE.bear0 + 26 * Math.sin(OE.t * 0.011) + 7 * Math.sin(OE.t * 0.037 + 1.3);
  const el = ENV.el || 0; OE.dayK = clamp((el + 4) / 10, 0, 1); const sk = OE.stormK = ENV.snow || 0; const dark = Math.max(sstep(-4, -10, el), OE.tunK, sk * 0.3);
  for (const k in OE.hz) OE.hz[k].value = OE_HZ0[k] * (1 + 24 * sk); if (sunLight && sk > 0) { sunLight.intensity *= 1 - 0.7 * sk; SHU.uHazeSunAmt.value *= 1 - 0.9 * sk; }
  if (OE.snowPts) { const on = sk > 0.01; OE.snowPts.visible = on; if (on) { const o = OE.snowU.uOff.value; o.x = (o.x - (OE.V + 8) * dt) % 120; o.y = (o.y - 1.8 * dt) % 15.4; OE.snowU.uK.value = sk * (1 - OE.tunK); OE.snowU.uB.value = 0.3 + 0.85 * sstep(-10, 6, el); OE.snowU.uNight.value = 1 - OE.dayK; OE.snowU.uPR.value = renderer.getPixelRatio() * renderer.domElement.clientHeight * 0.5 / Math.tan(camera.fov * DEG / 2); }
    OE.dome.visible = on; if (on) { OE.dome.position.copy(camera.position); OE.domeU.uK.value = sk * (1 - OE.tunK); const L = 0.1 + 0.9 * sstep(-6, 8, el); OE.domeU.uC.value.setRGB(0.78 * L, 0.81 * L, 0.86 * L); }
    OE.frost += ((sk > 0.5 ? 1 : 0) - OE.frost) * Math.min(1, dt * (SCENV.QA ? 50 : 0.03)); OE.frostM.opacity = 0.65 * OE.frost; OE.frostMesh.visible = OE.frost > 0.01; } if (MATS.oeTer) MATS.oeTer.emissiveIntensity = 0.3 * OE.dayK; OE.sparkU.value = 0.6 * OE.dayK * (1 - OE.tunK) * (1 - sk);
  OE.glow.value = sstep(10, 2, el) * sstep(-2, 1, el); OE.tw.value = sstep(1, -2, el) * sstep(-10, -4, el);
  if (OE.mistU) { OE.mistU.uS.value = s; OE.mistU.uK.value = 0.12 + 0.35 * (1 - OE.dayK) + 0.15 * OE.glow.value; }
  if (MATS.oeGlass) MATS.oeGlass.opacity = 0.04 + 0.42 * dark; if (MATS.chaletLit) MATS.chaletLit.emissiveIntensity = 1.6 * (1 - OE.dayK) + 1.2 * OE.tunK; if (OE.glowU) OE.glowU.value = OE.tunK;
  if (OE.steamM) for (const m of OE.steamM) m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z);
}
// ---------- sound: the wheels, the rumble, the glasses, doors and footsteps ----------
function trainSoundInit(c, loop) { const mk = (buf, type, f, q, gain) => { const s = loop(buf), fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.value = gain; s.connect(fl); fl.connect(g); g.connect(SND.amb); return { s, f: fl, g }; };
  OE.snd = { rum: mk(SND.pink, 'lowpass', 150, 0.7, 0.3), hiss: mk(SND.noise, 'bandpass', 2200, 0.5, 0.018), res: mk(SND.pink, 'bandpass', 180, 3, 0), wind: mk(SND.pink, 'bandpass', 380, 1.0, 0), whis: mk(SND.noise, 'bandpass', 1150, 7, 0), pass: mk(SND.pink, 'bandpass', 650, 0.6, 0) }; OE.nj = 0; }
function trainSoundUpdate(t) { const S = OE.snd; if (!S) return; const k = OE.tunK; S.rum.g.gain.setTargetAtTime(0.3 + 0.3 * k, t, 0.4); S.rum.f.frequency.setTargetAtTime(150 + 260 * k, t, 0.4); S.res.g.gain.setTargetAtTime(0.16 * k + 0.13 * (OE.viaK || 0), t, 0.4); S.res.f.frequency.setTargetAtTime((OE.viaK || 0) > 0.5 && k < 0.5 ? 105 : 180, t, 0.3); S.hiss.g.gain.setTargetAtTime((0.018 + 0.04 * k) * (1 - 0.4 * OE.stormK), t, 0.4); const sk = OE.stormK * (1 - k), gust = 0.5 + 0.5 * Math.sin(OE.t * 0.31) * Math.sin(OE.t * 0.13 + 1.7); S.wind.g.gain.setTargetAtTime(sk * (0.16 + 0.2 * gust), t, 0.6); S.wind.f.frequency.setTargetAtTime(320 + 160 * gust, t, 0.8); S.whis.g.gain.setTargetAtTime(sk * 0.025 * gust * gust, t, 0.6); { const o = OE.other, cx = camera.position.x; let pg = 0; if (o && o.on) { const nx = clamp(cx, o.g.position.x, o.g.position.x + o.L); pg = 0.9 / (1 + Math.pow(Math.hypot(cx - nx, 4.3) / 10, 2)); } S.pass.g.gain.setTargetAtTime(pg, t, 0.06); } }
function oeBurst(t0, f, q, v, dur, x, y, z, type) { const c = SND.ctx, s = c.createBufferSource(); s.buffer = SND.noise; const fl = c.createBiquadFilter(); fl.type = type || 'bandpass'; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur); const p = sndPanner(x, y, z, 3); s.connect(fl); fl.connect(g); g.connect(p); p.connect(SND.amb); s.start(t0, Math.random() * 1.5); s.stop(t0 + dur + 0.02); return p; }
function oeClick(t0, x, v) { oeBurst(t0, 900 + Math.random() * 500, 1.4, v, 0.07, x, -0.6, 0); const c = SND.ctx, o = c.createOscillator(), g = c.createGain(), p = sndPanner(x, -0.8, 0, 3); o.frequency.setValueAtTime(72, t0); o.frequency.exponentialRampToValueAtTime(40, t0 + 0.08); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v * 1.3, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.11); o.connect(g); g.connect(p); p.connect(SND.amb); o.start(t0); o.stop(t0 + 0.13); }
function oeTing(t0) { const c = SND.ctx, p = sndPanner(0.9, 0.85, -0.9, 1.5); p.connect(SND.amb); for (const [f, v] of [[2900 + Math.random() * 400, 0.03], [4500 + Math.random() * 600, 0.015]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.003); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.9); o.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 1); } }
function trainSoundTick(t) {
  if (!SND.ctx) return; if (!OE.nj || OE.nj < t) OE.nj = t + Math.max(0.03, (18.3 - ((OE.s + 7.85) % 18.3 + 18.3) % 18.3) / Math.max(OE.V, 1));
  if (OE.nj < t + 0.3) { const k = 15 / Math.max(OE.V, 1), v = 0.15 * (1 + 0.7 * OE.tunK + 0.45 * (OE.viaK || 0)) * (1 - 0.25 * OE.stormK); for (const [d, x] of [[0, 6.6], [2.5 / Math.max(OE.V, 1), 6.6], [13.2 / Math.max(OE.V, 1), -6.6], [15.7 / Math.max(OE.V, 1), -6.6]]) { oeClick(OE.nj + d, x, v * (0.85 + Math.random() * 0.3)); if (OE.tunK > 0.3) oeClick(OE.nj + d + 0.09, x, v * 0.35 * OE.tunK); } OE.nj += 18.3 / Math.max(OE.V, 1); }
  { const o = OE.other; if (o && o.on) { const cx = camera.position.x, nx = clamp(cx, o.g.position.x, o.g.position.x + o.L); if (Math.abs(cx - nx) < 0.5) for (let q = 0; q < 3; q++) oeClick(t + Math.random() * 0.1, cx + rnd(-3, 3), 0.22); } }
  if (OE.stormK > 0.3 && Math.random() < 0.7 * OE.stormK) oeBurst(t + Math.random() * 0.1, 4500 + Math.random() * 2500, 2, 0.006 * OE.stormK, 0.02, rnd(-9, 9), 1.4, Math.random() < 0.5 ? -1.45 : 1.45);
  if (Math.random() < 0.08) oeBurst(t + Math.random() * 0.1, 3500 + Math.random() * 2000, 3, 0.012, 0.04, rnd(-9, 9), 1.8, rnd(-1.3, 1.3));
  if (Math.random() < 0.1 / 28) oeTing(t + 0.05);
  if (Math.random() < 0.1 / 75) { oeBurst(t + 0.05, 220, 0.7, 0.3, 0.3, 9.8, 1, 0, 'lowpass'); oeBurst(t + 0.32, 2600, 4, 0.08, 0.04, 9.7, 1, 0.3); }
  if (Math.random() < 0.1 / 60) for (let k = 0; k < 5; k++) oeBurst(t + 0.05 + k * 0.48, 650, 0.8, 0.06, 0.07, 9.9, 0, 0.3, 'lowpass');
  // (v67) a level crossing's bells sweeping past outside, and the locomotive's whistle far ahead
  if (Math.random() < 0.1 / 150 && !OE.tunK) { const c = SND.ctx, pn = sndPanner(9, 1, -2, 6); pn.connect(SND.amb); if (pn.positionX) { pn.positionX.setValueAtTime(30, t); pn.positionX.linearRampToValueAtTime(-30, t + 4); } kitBell(c, pn, t + 0.05, 1350, 8, 0.45, 0.02); }
  if (Math.random() < 0.1 / 120) { const c = SND.ctx, pn = sndPanner(120, 4, -1, 60); pn.connect(SND.amb); for (const [dt, d] of [[0, 1.2], [1.5, 0.5]]) { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = 466; const o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 554; const g = c.createGain(); env(g, t + dt, 0.08, 0.02, d); o.connect(g); o2.connect(g); g.connect(pn); o.start(t + dt); o2.start(t + dt); o.stop(t + dt + d + 0.2); o2.stop(t + dt + d + 0.2); } }
}
// ---------- a 1930 menu, plan and place definition ----------
function oeMenuCard() {
  let el = document.getElementById('menuCard'); if (el) { el.remove(); return; }
  const row = t => `<div style="text-align:center;margin:7px 0">${t}</div>`;
  el = document.createElement('div'); el.id = 'menuCard'; el.style.cssText = 'position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(8,10,12,.55);padding:24px';
  el.innerHTML = `<div style="max-width:340px;width:100%;background:#f4ecd8;color:#2a1c12;border-radius:4px;padding:22px 22px 16px;box-shadow:0 12px 40px rgba(0,0,0,.45);font-family:Georgia,'Times New Roman',serif;font-size:16px;border:3px double #a8803a">
    <div style="text-align:center;font-size:10px;letter-spacing:.18em;color:#6a5030">COMPAGNIE INTERNATIONALE DES WAGONS-LITS</div><div style="text-align:center;font-style:italic;font-size:28px;font-weight:700;color:#6a1020;margin-top:6px">Orient-Express</div><div style="text-align:center;font-style:italic;font-size:14px;margin-bottom:10px">Dîner du 18 janvier 1930</div>`
    + ['Consommé Célestine', 'Truite de rivière au bleu', 'Noisettes d’agneau Rossini', 'Pommes Lorette · Haricots verts au beurre', 'Plateau de fromages', 'Bombe glacée Orient', 'Corbeille de fruits', 'Café'].map(row).join('')
    + `<div style="text-align:center;font-size:13px;font-style:italic;margin-top:12px;color:#6a5030">Prix du repas : 60 francs · tap to close</div></div>`;
  el.onclick = () => el.remove(); document.body.appendChild(el); }
function oePlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  g.fillStyle = '#e8e2d4'; g.fillRect(0, 0, W, H); { const [a, b] = T(-9.6, -1.4); g.fillStyle = '#5e1420'; g.fillRect(a, b, 19.2 * PLAN.ppm, 2.8 * PLAN.ppm); }
  g.fillStyle = '#f4f0e6'; for (const xc of BAYS) { let [a, b] = T(xc - 0.46, -1.36); g.fillRect(a, b, 0.92 * PLAN.ppm, 0.82 * PLAN.ppm); if (xc !== -7.35) { [a, b] = T(xc - 0.39, 0.71); g.fillRect(a, b, 0.78 * PLAN.ppm, 0.64 * PLAN.ppm); } } PLAN.img = cv; return cv; }
function oeSpots() { return [
  { id: 'oe-table', name: 'The window table', cap: 'Coffee, a silver pot and a French menu, with the Alps sliding past the glass.', p: [0.27, -0.95], y: 1.25, look: [2.4, 1.08, -2.25], walk: [0.27, -0.15], seat: true, sunset: true },
  { id: 'oe-view', name: 'At the table', cap: 'Porcelain with gold rims, crystal, and a menu dated the 18th of January 1930. Tap the menu to read it.', p: [0.55, -0.25], y: 1.5, look: [0.95, 0.8, -1.0] },
  { id: 'oe-aisle', name: 'The central aisle', cap: 'Velvet banquettes, mahogany and brass, under the Art Deco lamps.', p: [-3.6, 0.1], look: [9, 1.45, 0.1] },
  { id: 'oe-window', name: 'The opposite window', cap: 'Snowy forests and a far valley on the other side of the train.', p: [-7.35, 0.95], look: [-6.4, 1.25, 9] },
  { id: 'oe-glass', name: 'At the window', cap: 'The mountains, close to the glass.', p: [1.05, -0.3], y: 1.5, look: [1.8, 1.3, -9] },
  { id: 'oe-end', name: 'The end of the dining car', cap: 'The whole dining room in one long, warm perspective.', p: [8.95, 0.1], look: [-9, 1.35, 0.1] }]; }
defineLoc({
  id: 'orient', name: 'Orient Express, 1930', short: 'A dining car crossing the Swiss Alps, winter 1930', brand: 'Orient Express', title: 'Orient Express · 1930',
  blurb: 'A Wagons-Lits dining car crossing the snowy Alps on a winter afternoon.',
  lat: 46.62, lon: 8.03, tz: 1, bearing: 200, doy: 18, startHour: 15.2, weather: 'clear', exposure: 0.92, morningHour: 9.2,
  // rooms (v50): the dining car, each side's eight windows as one long strip (k = the share that is glass); the sun's beams through them
  // are cut into windows by the piers in the shadow map, and the trees passing outside flicker through them
  rooms: { boxes: [{ a: [-9.6, 0, -1.4], b: [9.6, 2.7, 1.4], walls: 'xXyzZ', ref: [0, 1.1, 0] }],
    windows: [-1, 1].flatMap(s => [0, 2, 4, 6].map(i => ({ room: 0, o: [BAYS[i] - 0.58, 0.9, s * 1.4], u: [BAYS[i + 1] - BAYS[i] + 1.16, 0, 0], v: [0, 0.96, 0], k: 0.71 }))),
    beams: [-1, 1].map(s => ({ room: 0, o: [BAYS[0] - 0.58, 0.9, s * 1.4], u: [BAYS[7] - BAYS[0] + 1.16, 0, 0], v: [0, 0.96, 0] })),
    gamma: 0.7, lo: 0.4, hi: 1.6, ao: 0.36, aoR: 0.3, aoMin: 0.5, beamK: 0.6, moteLen: 3 }, autoAO: { str: 0.34, r: 0.2 },
  site: { x0: -12, z0: -3.2, x1: 12, z1: 3.2 }, nav: { x0: -10, z0: -1.6, nx: 80, nz: 13 }, plan: { x0: -10.5, z0: -2.2, x1: 10.5, z1: 2.2 },
  spotIds: ['oe-table', 'oe-view', 'oe-aisle', 'oe-window', 'oe-end'],
  surfaceY: () => 0, walkable: (x, z) => oeWalk(x, z),
  stages: [
    ['Unpacking the photo textures', 5, () => oeTexLoad()],
    ['Polishing the mahogany', 8, () => genOrientTex()],
    ['Pressing the linen', 4, () => { genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); makeOrientMaterials(); oePhotoMats(); }],
    ['Building the carriage', 10, () => buildCarriage()],
    ['Setting the tables', 8, () => buildTables()]],
  afterMerge: () => { SCENV.ok = true; SCENV.key = ''; OE.tunFix = /tunnel/.test(location.hash); OE.forceXing = /xing/.test(location.hash); const jm = location.hash.match(/-g(\d+)/); if (jm) { OE.s = +jm[1]; OE.V = 0; } oeWorld(); },
  update: dt => oeUpdate(dt),
  spots: () => oeSpots(),
  seats: () => [{ id: 'main', label: 'The window table', spot: 'oe-table' }, { id: 'opposite', label: 'A table for two across the aisle', pose: () => ({ p: [2.4, 1.0], y: 1.25, look: [9, 1.0, 0.7], walk: [2.4, 0.25] }) }],
  start: () => { setMode('walk'); WALK.x = 0.27; WALK.z = -0.15; WALK.y = 1.6; WALK.yaw = -PI / 2; WALK.pitch = 0; WALK.seat = null; TOUR.i = 0;
    if (!SCENV.QA) { sitAt({ p: [0.27, -0.95], y: 1.25, look: [2.4, 1.08, -2.25], walk: [0.27, -0.15] }); ENV.sunset = { t: 0, dur: 1200, h0: SUNSET_H - 2.25, h1: SUNSET_H + 0.6 }; ENV.rate = 0; ENV.hour = ENV.sunset.h0; ENV.sunMode = '20'; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: 'Drag to look. Tap the aisle to walk. Tap the menu, a lamp, or a window to draw its curtain.',
  groupNames: { string: 'Ceiling lamps', lanterns: 'Table lamps', barlamps: 'Wall lights' }, sunsetLede: 'Choose your table and watch the Alps turn gold as the light fades.',
  music: 'none', ambience: 'train', planImage: () => oePlanImage(),
  soundInit: (c, loop) => trainSoundInit(c, loop), soundUpdate: t => trainSoundUpdate(t), soundTick: t => trainSoundTick(t),
  action: act => { if (act === 'menu') { oeMenuCard(); return true; } if (typeof act === 'string' && act.startsWith('curtain:')) { const c = OE.curt && OE.curt[+act.slice(8)]; if (c) c.visible = !c.visible; return true; } return false; },
  qaKeys: [['aisle centre', [0, 0.1]], ['near the end door', [8.9, 0.1]], ['far end', [-8.9, 0.1]], ['opposite window', [-7.35, 0.9]]],
  plights: [['ceil', 7, 0, 1.0], ['table', 3, 1, 0.8], ['sconce', 4, 3, 0.7]],
  rainCover: () => [-9.6, -1.42, 9.6, 1.42, 2.8], murmurK: 5, murmurPos: () => [9.4, 1.2, 0],
  clinkSpots: () => [[3.15, 0.8, -0.95], [-3.15, 0.8, 1.03], [5.25, 0.8, -0.95], [-1.05, 0.8, -0.95]],
  turnDown: { msg: 'Turn-down: the ceiling lamps low, the table lamps warm' },
  recenterYaw: -PI / 2, barAlways: true, lightsEl: 60, qaWalk: [0, 0.1], sceneEnv: true, sceneEnvY: 1.4, shadowR: 12
});

