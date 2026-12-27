// 266 • The village below the terrace (R9): rows of joined stone houses stepping down the hillside, one winding stepped
// street, cobbled lanes, a mosque, trees. Everything is built from quads into one mesh per material and part of the
// view, with the sky's shade (aO) and the street lamps' light (aL) worked out per vertex at load, and one shadow map of
// its own for the sun (gvVsStep): it redraws only when the sun has moved, so it costs the headset one texture.
const GVV_CELLS = { casement: 0, grille: 1, curtain: 2, shut: 3, plank: 4, blue: 5, kilim: 6, lamp: 7, rabat: 8, stripe: 9 };
function gvvAtlas() {
  if (typeof document === 'undefined') return new THREE.Texture();
  const [cv, g] = kitCv(1024, 1024), W = 256, H = 204.8;
  g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024);
  const cell = (i, f) => { const x = (i % 2) * W, y = Math.floor(i / 2) * H; for (const m of [0, 1]) { g.save(); g.beginPath(); g.rect(x + m * 512, y, W, H); g.clip(); g.translate(x + m * 512, y); f(m); g.restore(); } };
  const glass = m => { if (m) { g.fillStyle = '#fff'; } else { const k = g.createLinearGradient(0, 0, W * .4, H); k.addColorStop(0, '#8fa6b8'); k.addColorStop(.45, '#4d5b66'); k.addColorStop(1, '#23282c'); g.fillStyle = k; } g.fillRect(0, 0, W, H); };
  const bars = (m, c, xs, ys, w) => { g.fillStyle = m ? '#000' : c; for (const x of xs) g.fillRect(x * W - w / 2, 0, w, H); for (const y of ys) g.fillRect(0, y * H - w / 2, W, w); };
  const veil = (m, a) => { for (const s of [0, 1]) { const k = g.createLinearGradient(s ? W : 0, 0, s ? W * .62 : W * .38, 0); k.addColorStop(0, m ? 'rgba(150,120,90,' + a + ')' : 'rgba(228,214,190,' + a + ')'); k.addColorStop(1, 'rgba(200,190,170,0)'); g.fillStyle = k; g.fillRect(s ? W * .6 : 0, 0, W * .4, H); } };
  cell(0, m => { glass(m); veil(m, .32); bars(m, '#5d3d27', [0, .5, 1], [0, .34, 1], 17); bars(m, '#74502f', [.25, .75], [.67], 7); });
  cell(1, m => { glass(m); bars(m, '#4a3424', [0, .5, 1], [0, 1], 15); g.strokeStyle = m ? '#000' : '#1d1a19'; g.lineWidth = 5; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * W / 8, 0); g.lineTo(i * W / 8, H); g.stroke(); } for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(0, i * H / 5); g.lineTo(W, i * H / 5); g.stroke(); } });
  cell(2, m => { glass(m); veil(m, .5); veil(m, .35); bars(m, '#4f6a6c', [0, .5, 1], [0, .34, 1], 17); });
  cell(3, m => { if (m) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); return; } g.fillStyle = '#6e4a2e'; g.fillRect(0, 0, W, H); for (let y = 6; y < H; y += 12) { g.fillStyle = '#8a6240'; g.fillRect(10, y, W - 20, 6); g.fillStyle = '#3d2718'; g.fillRect(10, y + 7, W - 20, 3); } g.fillStyle = '#5a3a23'; for (const x of [0, W / 2 - 8, W - 14]) g.fillRect(x, 0, 16, H); });
  const door = (m, a, b, c) => { g.fillStyle = m ? '#000' : a; g.fillRect(0, 0, W, H); if (m) return; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * W / 8 + 2, 0, W / 8 - 4, H); } g.fillStyle = c; g.fillRect(W / 2 - 3, 0, 6, H); for (const y of [.2, .5, .8]) { g.fillRect(0, y * H - 5, W, 9); g.fillStyle = '#b89a66'; for (let i = 0; i < 16; i++) g.fillRect(i * W / 16 + 6, y * H - 2, 4, 4); g.fillStyle = c; } g.fillStyle = '#c9a868'; g.fillRect(W / 2 - 22, H * .56, 9, 13); g.fillRect(W / 2 + 13, H * .56, 9, 13); };
  cell(4, m => door(m, '#6b4327', '#7d5232', '#352116')); cell(5, m => door(m, '#4b6b6c', '#587b7a', '#2c4344'));
  const raw = im => { const [c, q] = kitCv(im.width, im.height), D = q.createImageData(im.width, im.height), n = im.width * im.height, k = im.data.length / n; for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) D.data[i * 4 + j] = im.data[i * k + j]; D.data[i * 4 + 3] = 255; } q.putImageData(D, 0, 0); return c; };   // photo tiles are kept as raw pixels
  const cloth = (i, t) => cell(i, m => { if (m) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); return; } g.fillStyle = '#8c2f22'; g.fillRect(0, 0, W, H); const im = TEX[t] && TEX[t].map && TEX[t].map.image; if (im && im.width) g.drawImage(im.data ? raw(im) : im, 0, 0, W, H); });
  cloth(6, 'gv_kilim'); cloth(8, 'gv_rabat'); cloth(9, 'gv_sabra');
  cell(7, m => { g.fillStyle = m ? '#fff' : '#d9c49a'; g.fillRect(0, 0, W, H); });
  const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t;
}
function gvvMats(U) {
  const T = k => { const t = TEX['gv_' + k]; return t ? t.map : new THREE.Texture(); };
  GV.vsU = { tVS: { value: null }, uVS: { value: 0 }, uVSM: { value: new THREE.Matrix4() }, uVSpx: { value: 1 / 1536 } };
  const make = (name, defs, map) => { const m = new THREE.ShaderMaterial({ name, vertexColors: true, uniforms: Object.assign({ map: { value: map } }, U, GV.vsU), defines: defs, extensions: { derivatives: true }, side: THREE.FrontSide,
    vertexShader: `
    attribute float aO,aL; uniform vec3 uSunDir; uniform float uDusk,uNight,uWarm,uMist; uniform mat4 uVSM;
    varying vec3 vAmb,vSun,vLamp,vCol,vS; varying vec4 vFog; varying vec2 vUv;
    void main(){
      vec3 p=position,n=normal; float away=length(p.xz);
      float hemi=.42+.44*max(n.y,0.)+.20*max(0.,dot(n,vec3(-.84,.22,.46)));
      vec3 fill=mix(vec3(.66,.74,.86),vec3(.39,.32,.41),uDusk); fill=mix(fill,vec3(.072,.099,.192),uNight);
      vec3 sun=mix(vec3(1.16,1.05,.90),vec3(1.12,.54,.25),uWarm);
      vAmb=fill*hemi*aO+vec3(.10,.075,.05)*(1.-uDusk)*aO; vSun=sun*max(dot(n,uSunDir),0.)*(1.-uDusk*.75)*1.18;
      vLamp=vec3(1.,.47,.17)*aL*smoothstep(.55,1.,uDusk);
      float sunward=clamp(dot(normalize(p.xz),normalize(uSunDir.xz)),0.,1.);
      vec3 fog=mix(vec3(.6,.722,.88),vec3(.94,.59,.43),uWarm*sunward); fog=mix(fog,vec3(.48,.314,.4),uDusk); fog=mix(fog,vec3(.019,.032,.069),uNight);
      vFog=vec4(fog,(1.-exp(-away*.00111*uMist))*.84);
      vCol=color; vUv=uv; vS=(uVSM*vec4(p+n*.07,1.)).xyz*.5+.5;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader: `
    uniform sampler2D map,tVS; uniform float uVS,uVSpx,uDusk,uNight;
    varying vec3 vAmb,vSun,vLamp,vCol,vS; varying vec4 vFog; varying vec2 vUv;
    float gvS(vec2 u){ return step(vS.z-.0011,dot(texture2D(tVS,u),vec4(1.,1./255.,1./65025.,0.))); }
    void main(){
      vec4 t4=texture2D(map,vUv); vec3 t=t4.rgb; t*=t; float cut=1.;
      #ifdef LEAF
      vec2 q=(vUv-vec2(.5,.702))/vec2(.18,.162); float ed=1.-dot(q,q)*.86+(dot(t4.rgb,vec3(.3,.6,.1))-.30)*1.9;   // a ragged, leafy edge from the photo's own light and dark
      cut=clamp((ed-.30)/max(fwidth(ed),.0001)+.5,0.,1.)*clamp((t4.a-.42)/max(fwidth(t4.a),.0001)+.5,0.,1.); if(cut<.05) discard;
      #endif
      float sh=1.;
      if(uVS>.5){ vec2 g=vS.xy/uVSpx-.5,f=fract(g),b=(floor(g)+.5)*uVSpx;
        float s=mix(mix(gvS(b),gvS(b+vec2(uVSpx,0.)),f.x),mix(gvS(b+vec2(0.,uVSpx)),gvS(b+vec2(uVSpx)),f.x),f.y);
        vec2 e=abs(vS.xy-.5); sh=max(s,step(.496,max(e.x,e.y))); }
      #ifdef PANE
      float glow=texture2D(map,vUv+vec2(.5,0.)).r;
      float on=smoothstep(vCol.x*.69,vCol.x*.69+.29,uDusk)*(1.-uNight*vCol.z*.78);
      vec3 c=t*(vAmb*1.3+vSun*sh*.7+vLamp*.6)+glow*on*vec3(1.,.40+.20*vCol.y,.13+.14*vCol.y)*(.55+.6*vCol.y);
      #else
      #ifdef LEAF
      float l=dot(t,vec3(.3,.6,.1)); t=vec3(.40+3.4*l)*(1.-.45*uNight);
      #endif
      #ifdef STONE
      t=mix(vec3(.40,.345,.26),mix(vec3(dot(t,vec3(.36,.52,.12))),t,.72),.58)*1.42;
      #endif
      #ifdef TILE
      t=mix(vec3(dot(t,vec3(.3,.6,.1))),t,.74)*1.18;
      #endif
      #ifdef CLOTH
      t=mix(vec3(dot(t,vec3(.3,.6,.1))),t,.78)*.95+.012;
      #endif
      vec3 c=vCol*t*(vAmb+vSun*sh+vLamp);
      #endif
      gl_FragColor=vec4(mix(c,vFog.rgb,vFog.a),cut);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }` }); m.userData.cast = m.userData.receive = false; return m; };
  const leafMat = m => { const o = MATS.gvolive && MATS.gvolive.map; m.uniforms.map.value = o || new THREE.Texture(); m.side = THREE.DoubleSide; m.alphaToCoverage = true; return m; };
  const at = gvvAtlas(), white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat); white.needsUpdate = true; GV.vAtlas = at;
  return { stone: make('gvvStone', { STONE: 1 }, T('ashlar')), rough: make('gvvRough', { STONE: 1 }, T('rubbleG')), tile: make('gvvTile', { TILE: 1 }, T('tileR')), cob: make('gvvCobble', { STONE: 1 }, T('cobbleG')),
    earth: make('gvvEarth', { STONE: 1 }, T('limeS')), pane: make('gvvPane', { PANE: 1 }, at), cloth: make('gvvCloth', { CLOTH: 1 }, at), plain: make('gvvPlain', {}, white), leaf: leafMat(make('gvvLeaf', { LEAF: 1 }, null)) };
}
// ctx: { ground, reliefAt, U, chimneys: [[x, z, r]], design }
function gvVillage(ctx) {
  const { reliefAt, design } = ctx, R = mulberry32(90417), M = gvvMats(ctx.U), pick = a => a[Math.floor(R() * a.length)], rr = (a, b) => a + (b - a) * R();
  const Yg = (x, z) => ctx.ground(x, z) + .30 * sstep(70, 62, Math.hypot(x, z));
  const bk = {}; let zone = 'C';
  const G = m => bk[zone + ':' + m] || (bk[zone + ':' + m] = { m, p: [], n: [], u: [], c: [], ix: [] });
  // ---- frames and quads. A frame turns local (a right, b up, c out) into the world.
  const Fr = (x, y, z, th) => ({ x, y, z, th, s: Math.sin(th), c: Math.cos(th) });
  const at = (F, a, b, c) => [F.x + a * F.c + c * F.s, F.y + b, F.z - a * F.s + c * F.c];
  const sub = (F, a, b, c, t) => { const p = at(F, a, b, c); return Fr(p[0], p[1], p[2], F.th + (t || 0)); };
  const col3 = c => { const k = typeof c === 'number' ? col(c) : c; return [k.r, k.g, k.b]; };
  function quad(m, F, pts, uv, c) {            // four or three local points, anticlockwise from outside
    const B = G(m), P = pts.map(q => at(F, q[0], q[1], q[2])), k = B.p.length / 3, e = [0, 1, 2].map(i => P[1][i] - P[0][i]), f = [0, 1, 2].map(i => P[P.length - 1][i] - P[0][i]);
    let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l);
    for (let i = 0; i < P.length; i++) { B.p.push(...P[i]); B.n.push(...n); B.u.push(uv[i][0], uv[i][1]); B.c.push(...c); }
    B.ix.push(k, k + 1, k + 2); if (P.length === 4) B.ix.push(k, k + 2, k + 3);
  }
  const SC = { stone: 1 / 1.75, rough: 1 / 1.9, tile: 1 / 2.1, cob: 1 / 1.7, earth: .3, plain: 1, leaf: 1 };
  function box(m, F, a, b, c, w, h, d, clr, o) { o = o || {}; const C = Array.isArray(clr) ? clr : col3(clr), s = SC[m] || 1, x = w / 2, z = d / 2, y0 = b, y1 = b + h, j = o.j || 0;
    const q = (p, u) => quad(m, F, p.map(v => [a + v[0], v[1], c + v[2]]), u, C), U = (l, k) => [[j, y0 * s], [j + l * s, y0 * s], [j + l * s, y1 * s], [j, y1 * s]];
    q([[-x, y0, z], [x, y0, z], [x, y1, z], [-x, y1, z]], U(w)); q([[x, y0, -z], [-x, y0, -z], [-x, y1, -z], [x, y1, -z]], U(w));
    q([[x, y0, z], [x, y0, -z], [x, y1, -z], [x, y1, z]], U(d)); q([[-x, y0, -z], [-x, y0, z], [-x, y1, z], [-x, y1, -z]], U(d));
    if (!o.noTop) q([[-x, y1, z], [x, y1, z], [x, y1, -z], [-x, y1, -z]], [[0, 0], [w * s, 0], [w * s, d * s], [0, d * s]]);
    if (o.bottom) q([[-x, y0, -z], [x, y0, -z], [x, y0, z], [-x, y0, z]], [[0, 0], [w * s, 0], [w * s, d * s], [0, d * s]]); }
  const cellUV = (i, u, v) => { const c = GVV_CELLS[i]; return [((c % 2) + .02 + .96 * u) * .25, 1 - (Math.floor(c / 2) + .98 - .96 * v) * .2]; };
  const cloth = (F, a, b, c, w, h, d, k) => { const x = w / 2, z = d / 2, E = [1, 1, 1], q = (p, r) => quad('cloth', F, p.map(v => [a + v[0], b + v[1], c + v[2]]), [[0, 0], [1, 0], [1, r], [0, r]].map(t => cellUV(k, t[0], t[1])), E);
    q([[-x, h, z], [x, h, z], [x, h, -z], [-x, h, -z]], 1); if (h > .06) { q([[-x, 0, z], [x, 0, z], [x, h, z], [-x, h, z]], .3); q([[x, 0, z], [x, 0, -z], [x, h, -z], [x, h, z]], .3); q([[-x, 0, -z], [-x, 0, z], [-x, h, z], [-x, h, -z]], .3); q([[x, 0, -z], [-x, 0, -z], [-x, h, -z], [x, h, -z]], .3); } };
  // ---- leaves: a lumpy ball, smooth-shaded
  // Each clump is a handful of crossed sprays cut from the olive's crown, lit as one round mass.
  function blob(x, y, z, r, h, c, n) { const C = col3(c); n = n || Math.max(5, Math.min(13, Math.round(6 + r * 6))); const B = G('leaf');
    for (let i = 0; i < n; i++) { const a = i * 2.4 + R(), e = (i + .5) / n * 1.5 - .45, ce = Math.cos(e), N = [Math.sin(a) * ce, Math.sin(e), Math.cos(a) * ce], o = [x + N[0] * r * .5, y + N[1] * h * .55, z + N[2] * r * .5], t = R() * PI, q = r * rr(.72, .95), g = Math.max(h, r * .3) * rr(.72, .95);
      // a card square to a direction between outward and up, turned at random in its own plane
      let U = [Math.cos(a), 0, -Math.sin(a)], V = [N[1] * U[2] - N[2] * U[1], N[2] * U[0] - N[0] * U[2], N[0] * U[1] - N[1] * U[0]]; const ct = Math.cos(t), st = Math.sin(t), u0 = .32, v0 = .54, w = .36, k = B.p.length / 3;
      for (const [s0, t0] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = s0 * ct - t0 * st, l = s0 * st + t0 * ct, P = [0, 1, 2].map(m => o[m] + U[m] * p * q + V[m] * l * (m === 1 ? g : q)), D = [P[0] - x, (P[1] - y) * r / h, P[2] - z], L = Math.hypot(...D) || 1, sh = .66 + .34 * clamp((P[1] - y) / h * .5 + .5, 0, 1); B.p.push(...P); B.n.push(D[0] / L, D[1] / L * .8 + .2, D[2] / L); B.u.push(u0 + (s0 + 1) / 2 * w, v0 + (t0 + 1) / 2 * w * .9); B.c.push(C[0] * sh, C[1] * sh, C[2] * sh); }
      B.ix.push(k, k + 1, k + 2, k, k + 2, k + 3); } }
  const LEAF = [0x5f7040, 0x6d7d4b, 0x55683c, 0x77824f], BLOOM = [0xe6c3bd, 0xeed6d0];
  function tree(x, z, h, bloom) { const y = Yg(x, z), F = Fr(x, y - .3, z, R() * 3); box('plain', F, 0, 0, 0, .22, h * .55, .22, 0x5b4636, { noTop: true });
    for (let i = 0; i < 5; i++) { const a = i * 1.9 + R(), q = i ? h * .20 : 0; blob(x + Math.sin(a) * q, y + h * (.62 + (i ? rr(-.10, .10) : .12)), z + Math.cos(a) * q, h * rr(.19, .25), h * rr(.16, .21), bloom ? pick(BLOOM) : pick(LEAF)); } }
  function poplar(x, z, h) { const y = Yg(x, z); for (let i = 0; i < 4; i++) blob(x, y + h * (.2 + i * .21), z, h * (.085 - i * .014), h * .15, i % 2 ? 0x55683c : 0x64763f); }
  // ---- walls: one bay at a time, so every opening is a hole with real depth
  let seg = 8; const out = (w, h, arch) => { const p = [[w / 2, -h / 2]]; if (arch) { const s = Math.min(w * .5, h * .42), t = h / 2 - s; for (let i = 0; i <= seg; i++) { const a = i * PI / seg; p.push([w * .5 * Math.cos(a), t + s * Math.sin(a)]); } } else p.push([w / 2, h / 2], [-w / 2, h / 2]); p.push([-w / 2, -h / 2]); return p; };
  function bay(W, u0, u1, v0, v1, z, m, C, o) {
    const s = SC[m], uv = p => [p[0] * s + W.j, (W.y + p[1]) * s], q = p => quad(m, W, p.map(t => [t[0], t[1], z]), p.map(uv), C);
    if (!o) return q([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    const p = out(o.w, o.h, o.arch).map(t => [t[0] + o.u, t[1] + o.v]), L = o.u - o.w / 2, Q = o.u + o.w / 2, b = o.v - o.h / 2, n = p.length, sp = p[1][1];
    q([[u0, v0], [u1, v0], [u1, b], [u0, b]]); q([[u0, b], [L, b], [L, sp], [u0, sp]]); q([[Q, b], [u1, b], [u1, sp], [Q, sp]]);
    q([[u0, sp], [L, sp], [L, v1], [u0, v1]]); q([[Q, sp], [u1, sp], [u1, v1], [Q, v1]]);
    for (let i = 1; i < n - 2; i++) q([p[i + 1], p[i], [p[i][0], v1], [p[i + 1][0], v1]]);
    const D = o.deep || .27, dk = C.map(t => t * .82);
    for (let i = 0; i < n - 1; i++) { const a = p[i], e = p[i + 1]; quad(m, W, [[a[0], a[1], z], [e[0], e[1], z], [e[0], e[1], z - D], [a[0], a[1], z - D]], [[0, 0], [0, .4], [D * s, .4], [D * s, 0]], dk); }
    quad(m, W, [[L, b, z], [Q, b, z], [Q, b, z - D], [L, b, z - D]], [[0, 0], [o.w * s, 0], [o.w * s, .2], [0, .2]], C);
    pane(W, p, z - D, o); design.openings++;
    if (o.door && !design.doorProbe) design.doorProbe = { origin: at(W, o.u, o.v, z + .1), dir: [-W.s, 0, -W.c], depth: D + .1 };
    // the carved band round the arch, a sill, shutters or a step
    const lt = C.map(t => t * 1.13), e = .15, g = out(o.w + 2 * e, o.h + e, o.arch).map(t => [t[0] + o.u, t[1] + o.v + e / 2]), zz = z + .055;
    for (let i = 0; i < n - 1; i++) { quad(m, W, [[p[i][0], p[i][1], zz], [g[i][0], i ? g[i][1] : p[i][1], zz], [g[i + 1][0], i < n - 2 ? g[i + 1][1] : p[i + 1][1], zz], [p[i + 1][0], p[i + 1][1], zz]], [[.1, .3], [.1 + e * s, .3], [.1 + e * s, .55], [.1, .55]], lt);
      if (seg > 5) quad(m, W, [[g[i][0], i ? g[i][1] : p[i][1], zz], [g[i][0], i ? g[i][1] : p[i][1], z], [g[i + 1][0], i < n - 2 ? g[i + 1][1] : p[i + 1][1], z], [g[i + 1][0], i < n - 2 ? g[i + 1][1] : p[i + 1][1], zz]], [[0, 0], [.04, 0], [.04, .3], [0, .3]], lt); }
    if (o.door) { box(m, W, o.u, b - .34, z + .30, o.w + .7, .32, .58, C); lampPt(W, o.u + o.w / 2 + .38, b + 1.9, z + .16, .32); }
    else { box(m, W, o.u, b - .13, z + .06, o.w + .34, .12, .2, lt); if (o.sh) for (const t of [-1, 1]) box('plain', W, o.u + t * (o.w * .75 + .13), b, z + .035, o.w * .48, o.h * (o.arch ? .78 : 1), .05, o.sh); }
  }
  function pane(W, p, z, o) { const L = o.u - o.w / 2, b = o.v - o.h / 2, C = [R(), R(), R()], uv = t => cellUV(o.k, (t[0] - L) / o.w, (t[1] - b) / o.h), n = p.length, c = [o.u, b];
    for (let i = 0; i < n - 1; i++) { if (i === 0 && !o.arch && 0) continue; quad('pane', W, [[c[0], c[1], z], [p[i][0], p[i][1], z], [p[i + 1][0], p[i + 1][1], z]], [uv(c), uv(p[i]), uv(p[i + 1])], C); } }
  // ---- street and door lamps: an iron bracket and a lantern; the light itself is worked out per vertex at the end
  const lamps = [];
  function lampPt(W, a, b, c, k) { const p = at(W, a, b, c); lamps.push([...p, k]); box('plain', W, a, b + .17, c - .05, .035, .035, .24, 0x241f1d); lantern(W, a, b - .17, c); }
  function lantern(W, a, b, c) { const q = .085, E = [.12, .75, 0], P = [[[-q, 0, q], [q, 0, q], [q, .27, q], [-q, .27, q]], [[q, 0, q], [q, 0, -q], [q, .27, -q], [q, .27, q]], [[q, 0, -q], [-q, 0, -q], [-q, .27, -q], [q, .27, -q]], [[-q, 0, -q], [-q, 0, q], [-q, .27, q], [-q, .27, -q]]];
    for (const f of P) quad('pane', W, f.map(v => [a + v[0], b + v[1], c + v[2]]), [[0, 0], [1, 0], [1, 1], [0, 1]].map(t => cellUV('lamp', ...t)), E); box('plain', W, a, b + .27, c, .22, .05, .22, 0x241f1d); }
  // ---- height raster, for the sky's shade
  const HN = 288, HS = .5, HX = -72, HZ = -112, Hh = new Float32Array(HN * HN).fill(-99);
  function stamp(F, a0, a1, c0, c1, y) { const nA = Math.ceil((a1 - a0) / .4), nC = Math.ceil((c1 - c0) / .4); for (let i = 0; i <= nA; i++) for (let j = 0; j <= nC; j++) { const p = at(F, lerp(a0, a1, i / nA), 0, lerp(c0, c1, j / nC)), x = Math.floor((p[0] - HX) / HS), z = Math.floor((p[2] - HZ) / HS); if (x >= 0 && z >= 0 && x < HN && z < HN) { const k = z * HN + x; if (y > Hh[k]) Hh[k] = y; } } }
  // ---- one block of a house. F's c axis is the front; a in [-w/2, w/2], c in [-d/2, d/2], from y0 to y1
  const TINT = [0xf4e6cf, 0xeed9bb, 0xe6cda9, 0xf6ecdb, 0xe9d3b8, 0xf1dcc2], ROOF = [0xffffff, 0xf2e2d6, 0xe3cbb9, 0xfff0e2], SHUT = [0x3f6b70, 0x6d7650, 0x7a4c30, 0x4e6f86, 0x8a5a38];
  function block(F, w, d, y0, y1, o) {
    const C = o.C, m = o.m || 'stone', near = o.near, base = o.base === undefined ? 0 : o.base;
    stamp(F, -w / 2, w / 2, -d / 2, d / 2, F.y + y1);
    for (let k = 0; k < 4; k++) { if (k === 2 && !o.all) continue;   // the side away from the terrace can never be seen: you can't leave it
     
      const ww = k % 2 ? d : w, W = Fr(F.x, F.y, F.z, F.th + k * PI / 2), z = (k % 2 ? w : d) / 2; W.j = R();
      const rows = Math.max(1, Math.round((y1 - y0) / 2.85)), cols = Math.max(1, Math.round(ww / (near ? 2.35 : 2.9))), H = (y1 - y0) / rows, bw = ww / cols, dc = Math.floor(R() * cols), sh = R() < .4 ? pick(SHUT) : 0, kind = pick(['casement', 'casement', 'grille', 'curtain']), arch = R() < .7;
      for (let r = 0; r < rows; r++) { const v0 = y0 + r * H, v1 = v0 + H; for (let i = 0; i < cols; i++) { const u0 = -ww / 2 + i * bw, u1 = u0 + bw, door = o.door && k === 0 && (near || R() < .4) && r === 0 && i === dc, has = door || (bw > 1.5 && !(o.blind && o.blind[k] && F.y + v1 < o.blind[k]) && R() < (r || !o.door ? .82 : .5));
        let q = null; if (has) { const hh = door ? 2.12 : Math.min(H - 1.15, rr(1.25, 1.55)); q = { u: (u0 + u1) / 2, v: door ? v0 + .16 + hh / 2 : v0 + .95 + hh / 2, w: door ? 1.12 : rr(.78, .95), h: hh, arch: door || arch, door, k: door ? (R() < .64 ? 'plank' : 'blue') : R() < .12 ? 'shut' : kind, sh: near && sh }; }
        if (near) bay(W, u0, u1, v0, v1, z, m, C, q); else { quad(m, W, [[u0, v0, z], [u1, v0, z], [u1, v1, z], [u0, v1, z]], [[u0, W.y + v0], [u1, W.y + v0], [u1, W.y + v1], [u0, W.y + v1]].map(t => [t[0] * SC[m], t[1] * SC[m]]), C); if (q) pane(W, out(q.w, q.h, q.arch && F.lod > 1).map(t => [t[0] + q.u, t[1] + q.v]), z + .035, q); } } }
      if (base) quad('rough', W, [[-ww / 2, y0 - base, z], [ww / 2, y0 - base, z], [ww / 2, y0, z], [-ww / 2, y0, z]], [[0, 0], [ww * .52, 0], [ww * .52, base * .52], [0, base * .52]], C.map(t => t * .9));
      if (near && !(o.blind && o.blind[k])) { const lt = C.map(t => t * 1.1), e = .1; for (let r = 1; r < rows; r++) box(m, W, 0, y0 + r * H - .09, z, k % 2 ? ww - 2 * e : ww + 2 * e, .15, 2 * e, lt, { bottom: true }); }
    }
    const top = C.map(t => t * .93);
    if (o.roof === 'flat') {
      const h = o.ph || .7, t = .22, pv = o.pv || [.86, .78, .66];
      quad(m, F, [[-w / 2, y1, d / 2], [w / 2, y1, d / 2], [w / 2, y1, -d / 2], [-w / 2, y1, -d / 2]], [[0, 0], [w * .42, 0], [w * .42, d * .42], [0, d * .42]], pv);
      if (near) { const lt = C.map(t => t * 1.12); for (let k = 0; k < 4; k++) { if (o.open === k) continue; const ww = k % 2 ? d : w, W = Fr(F.x, F.y, F.z, F.th + k * PI / 2), z = (k % 2 ? w : d) / 2; box(m, W, 0, y1, z - t / 2, k % 2 ? ww - 2 * t : ww, h, t, C, { noTop: true });   // the odd sides stop between the even ones: overlapping corners flicker
        box(m, W, 0, y1 + h, z - t / 2, k % 2 ? ww - 2 * t - .14 : ww + .12, .09, t + .14, lt, { bottom: true }); if (k !== 2) box(m, W, 0, y1 - .16, z + .05, k % 2 ? ww - .04 : ww + .2, .17, .14, lt, { bottom: true }); } }
      else for (const k of [0, 2]) { const W = Fr(F.x, F.y, F.z, F.th + k * PI / 2); box(m, W, 0, y1, d / 2 - .1, w, .5, .2, top); }
    } else {
      const e = near ? .38 : .25, a = w / 2 + e, c = d / 2 + e, rise = Math.min(w, d) * .5 * .52, T = col3(pick(ROOF)), long = w >= d, s = SC.tile, hp = .72;   // hipped, ridge along the longer side
      const rl = long ? Math.max(0, a - c * hp) : 0, rc = long ? 0 : Math.max(0, c - a * hp), y = y1 - .04, Y = y + rise, N = long ? [[-rl, Y, 0], [rl, Y, 0]] : [[0, Y, -rc], [0, Y, rc]];
      const tq = p => { const e0 = p[0], e1 = p[1], L = Math.hypot(e1[0] - e0[0], e1[2] - e0[2]), dx = [(e1[0] - e0[0]) / L, (e1[2] - e0[2]) / L]; quad('tile', F, p, p.map(t => { const u = (t[0] - e0[0]) * dx[0] + (t[2] - e0[2]) * dx[1], hx = t[0] - e0[0] - u * dx[0], hz = t[2] - e0[2] - u * dx[1]; return [u * s, Math.hypot(hx, hz, t[1] - e0[1]) * s]; }), T); };
      if (long) { tq([[-a, y, c], [a, y, c], N[1], N[0]]); tq([[a, y, -c], [-a, y, -c], N[0], N[1]]); tq([[a, y, c], [a, y, -c], N[1]]); tq([[-a, y, -c], [-a, y, c], N[0]]); }
      else { tq([[a, y, c], [a, y, -c], N[0], N[1]]); tq([[-a, y, -c], [-a, y, c], N[1], N[0]]); tq([[-a, y, c], [a, y, c], N[1]]); tq([[a, y, -c], [-a, y, -c], N[0]]); }
      if (near) { box('plain', F, 0, y - .13, 0, 2 * a - .06, .125, 2 * c - .06, 0x6a4a33, { bottom: true, noTop: true });
        const cap = (p, q) => { const L = Math.hypot(q[0] - p[0], q[2] - p[2]); if (L < .3) return; const W = sub(F, (p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2, long ? 0 : PI / 2); box('tile', W, 0, Y - .07, 0, L + .2, .15, .24, T.map(t => t * .9)); }; cap(N[0], N[1]);
        chimney(F, (long ? rl : 0) * .6 + .5, y + rise * .55, long ? .5 : rc * .4, C, m); }
    }
  }
  function chimney(F, a, b, c, C, m) { box(m || 'stone', F, a, b, c, .5, 1.25, .5, C); box(m || 'stone', F, a, b + 1.25, c, .66, .1, .66, C.map(t => t * 1.1), { bottom: true }); for (const t of [-1, 1]) box('plain', F, a + t * .15, b + 1.35, c, .16, .26, .16, 0xa35f41); }
  // ---- what people keep on their roofs
  function pergola(F, a, y, c, w, d) { const K = 0x7a5538; for (const s of [-1, 1]) for (const t of [-1, 1]) box('plain', F, a + s * w / 2, y, c + t * d / 2, .11, 2.15, .11, K); for (const t of [-1, 1]) box('plain', F, a, y + 2.15, c + t * d / 2, w + .4, .13, .1, K, { bottom: true });
    const cv = R(); if (cv < .4) quad('plain', F, [[-w / 2 + a, y + 2.32, c + d / 2], [w / 2 + a, y + 2.32, c + d / 2], [w / 2 + a, y + 2.32, c - d / 2], [-w / 2 + a, y + 2.32, c - d / 2]], [[0, 0], [1, 0], [1, 1], [0, 1]], col3(pick([0xefe4cf, 0xe8d3b0, 0xd9b58c]))); else { for (let i = 0; i < 7; i++) box('plain', F, a + (i - 3) * w / 6.2, y + 2.28, c, .07, .08, d + .4, K); if (cv < .85) for (let i = 0; i < 9; i++) { const p = at(F, a + ((i % 3) - 1 + rr(-.3, .3)) * w * .36, y + 2.4, c + (Math.floor(i / 3) - 1 + rr(-.3, .3)) * d * .4); blob(p[0], p[1], p[2], rr(.55, .8), .16, pick(LEAF), 6); } } }
  function pot(F, a, y, c, k) { const h = .3 + .16 * R(); box('plain', F, a, y, c, .3, h, .3, pick([0xb06a48, 0xa8603f, 0xc08a5e])); const p = at(F, a, y + h + .18, c); blob(p[0], p[1], p[2], .25, .26, k ? pick([0xb23a3e, 0xc9596a, 0xd98a94]) : pick(LEAF)); }
  function divan(F, a, y, c, w) { const k = pick(['kilim', 'rabat', 'stripe']); cloth(F, a, y, c + .95, w * .8, .025, 1.5, pick(['rabat', 'kilim'])); box('stone', F, a, y, c, w - .05, .32, .7, [.95, .86, .72]); cloth(F, a, y + .32, c, w, .15, .75, k); cloth(F, a, y + .47, c - .28, w, .3, .16, k === 'kilim' ? 'stripe' : 'kilim'); box('plain', F, a, y, c + 1.0, .95, .34, .6, 0x6d452b); box('plain', F, a - .2, y + .34, c + 1.0, .3, .04, .3, 0xc79a55); }
  function roofLife(F, w, d, y) { const z = d / 2 - .55, k = R(), W2 = w / 2 - .7;
    if (k < .55 && w > 4.4 && d > 3.6) { pergola(F, -w * .12, y, -d * .13, Math.min(3.4, w * .55), Math.min(2.6, d * .5)); divan(F, -w * .12, y, -d * .13 - .5, Math.min(2.5, w * .42)); }
    else if (k < .8 && w > 3.6) divan(F, 0, y, -d / 2 + .75, Math.min(2.8, w * .5));
    else { const L = w - 1.4; for (const s of [-1, 1]) box('plain', F, s * L / 2, y, 0, .06, 1.75, .06, 0x5c5148); box('plain', F, 0, y + 1.7, 0, L, .015, .015, 0x8c857c); let a = -L / 2 + .4; while (a < L / 2 - .5) { const cw = rr(.45, 1.1), ch = rr(.55, 1.15), c = col3(pick([0xf3efe6, 0xe9e6de, 0xb9c9d6, 0xc8614c, 0xe5cf9d])); if (a + cw > L / 2) break; for (const f of [1, -1]) quad('plain', F, [[a, y + 1.7 - ch, f * .01], [a + cw, y + 1.7 - ch, f * .01], [a + cw, y + 1.7, f * .01], [a, y + 1.7, f * .01]][f > 0 ? 'slice' : 'reverse'](), [[0, 0], [1, 0], [1, 1], [0, 1]], c); a += cw + rr(.08, .3); } }
    const np = 2 + Math.floor(R() * 4), red = R() < .6; for (let i = 0; i < np; i++) pot(F, W2 - i * rr(.42, .55), y, z, red && i % 2 === 0);
    if (R() < .4) hang(F, rr(-.3, .3) * w, y + .86, d / 2 + .2); }
  function hang(F, a, y, c) { const E = [.95, .95, .95], u = (x, t) => cellUV('kilim', x, t); quad('cloth', F, [[a - .6, y - 1.05, c + .15], [a + .6, y - 1.05, c + .15], [a + .6, y, c + .15], [a - .6, y, c + .15]], [u(0, 0), u(1, 0), u(1, .8), u(0, .8)], E); quad('cloth', F, [[a - .6, y, c + .15], [a + .6, y, c + .15], [a + .6, y, c - .5], [a - .6, y, c - .5]], [u(0, .8), u(1, .8), u(1, 1), u(0, 1)], E); }
  function oriel(F, w, d, y, C) { const a = rr(-.2, .2) * w, W = Math.min(2.5, w * .42), c = d / 2, q = .72, K = 0x7c5535, H = 2.05; for (const s of [-1, 0, 1]) box('plain', F, a + s * W * .42, y - .42, c + .25, .13, .42, .5, 0x5d3f28, { bottom: true });
    box('plain', F, a, y, c + q / 2, W, H, q, K, { bottom: true }); const T = Fr(F.x, F.y, F.z, F.th); for (let i = 0; i < 3; i++) { const u = a + (i - 1) * W / 3.1, o = { u, v: y + 1.22, w: W / 3.7, h: 1.2, k: 'casement' }; pane(T, out(o.w, o.h, 0).map(t => [t[0] + u, t[1] + o.v]), c + q + .02, o); }
    quad('tile', F, [[a - W / 2 - .15, y + H, c + q + .2], [a + W / 2 + .15, y + H, c + q + .2], [a + W / 2 + .15, y + H + .42, c], [a - W / 2 - .15, y + H + .42, c]], [[0, 0], [W * .55, 0], [W * .55, .5], [0, .5]], [1, .95, .9]); }
  // ---- a house: a main block and, more often than not, a smaller one stepped back on top or beside it
  const houses = [];
  function house(x, z, w, d, st, th, near, r, bl) {
    seg = r < 27 ? 8 : 4;
    let lo = 1e9, hi = -1e9; for (const a of [-1, 1]) for (const c of [-1, 1]) { const p = at(Fr(x, 0, z, th), a * w / 2, 0, c * d / 2), y = Yg(p[0], p[2]); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const F = Fr(x, lerp(lo, hi, .72), z, th), C = col3(pick(TINT)); { const k = rr(.92, 1.07); for (let i = 0; i < 3; i++) C[i] *= k; } const base = F.y - lo + 1.0, H = (st = near ? Math.max(1, Math.min(st, Math.floor((-5.9 - F.y) / 2.85))) : st) * 2.85 + rr(.15, .5), k = R(),   // the near town stays under the eye line, chimneys and all
      m = R() < .16 ? 'rough' : 'stone', low = near && F.y + H > -6.4; F.lod = near ? 2 : 1; houses.push(F); design[near ? 'nearHouses' : 'farHouses']++;
    if (near && R() < .5) { const sx = R() < .5 ? -1 : 1, c = R() < .4 ? pick([0xa87584, 0xb98d99]) : pick(LEAF); for (let i = 0; i < 5; i++) { const p = at(F, sx * (w / 2 - .5 - i * rr(.05, .28)), .5 + i * H / 5.2, d / 2 + .12); blob(p[0], p[1], p[2], rr(.45, .7), rr(.45, .65), i > 1 ? c : pick(LEAF), r < 27 ? 11 : 6); } }   // a climber up one corner
    const opt = { C, near, base, m, door: true, blind: bl };
    if (k < .36 && !(low && F.y + H > -5.4)) { block(F, w, d, 0, H, Object.assign(opt, { roof: 'hip' })); if (near && st > 1 && R() < .6) oriel(F, w, d, 2.95, C); return; }
    block(F, w, d, 0, H, Object.assign(opt, { roof: 'flat', ph: rr(.6, .85) }));
    if (near && st > 1 && R() < .4) oriel(F, w, d, 2.95, C);
    if (k < .74 && !low) { const w2 = w * rr(.42, .62), d2 = d * rr(.5, .72), sx = R() < .5 ? -1 : 1, S = sub(F, sx * (w - w2) / 2 - sx * .28, H, -(d - d2) / 2 + .28); S.lod = F.lod; block(S, w2, d2, 0, 2.65, { C, near, m, roof: R() < .62 ? 'hip' : 'flat', ph: .4, door: true, base: 0 });
      if (near) { const T = sub(F, -sx * w2 / 2, 0, 0); if (w - w2 > 2.6) roofLife(T, w - w2 - .3, d, H); } }
    else if (near) { roofLife(F, w - .4, d - .4, H); chimney(F, w / 2 - .7, H, -d / 2 + .7, C, m); }
  }
  // ---- the winding stepped street and the lanes that follow the slope
  const st0 = r => .05 + .16 * Math.sin(r * .115 + .4) * sstep(9, 16, r);     // the street's bearing at each distance
  const LANES = [19.2, 28.3, 37.6, 47.6], ROWS = [[14.7, 5.6, 1.35], [23.7, 5.9, 1.7], [32.9, 6.0, 2.0], [42.5, 6.2, 2.2], [52.6, 6.2, 2.3], [61.5, 6.0, 2.4]];
  const blocked = (x, z, k) => reliefAt(x, z) > (k || 1.5) || ctx.chimneys.some(c => Math.hypot(c[0] - x, c[1] - z) < c[2] * 1.3 + 1.6);
  const polar = (r, a) => [r * Math.sin(a), -r * Math.cos(a)], zOf = a => a < -.42 ? 'L' : a > .42 ? 'R' : 'C';
  const gaps = [];
  for (const [rad, dep, sty] of ROWS) {
    const row = []; let a = -1.42 + R() * .05; while (a < 1.42) {
      const r = rad + rr(-.75, .75), sa = st0(r), d = dep + rr(-.5, .5); let w = rr(5.2, 8.6); const left = (sa - a) * r - 1.75;   // cut to fit beside the street
      if (a < sa + 1.6 / r && left < w + 3) { if (left < 3.8) { a = sa + 1.7 / r; continue; } w = left > 8.6 ? left / 2 : left; }
      const da = w / rad, m = a + da / 2, p = polar(r, m); zone = rad > 47 ? 'M' : zOf(m);   // the last rows show over the parapet from indoors, the first never do
      if (r < 20 && Math.abs(p[0]) > 25 || [-.5, 0, .5].some(t => [-.5, .5].some(s => blocked(...polar(r + s * d, m + t * da))))) { a += .05; if (!blocked(...p)) gaps.push(p); continue; }
      if (R() < .10) { a += rr(3, 4.6) / rad; gaps.push(polar(r, a - 2 / rad)); continue; }
      const st = Math.max(1, Math.min(3, Math.floor(sty * rr(.62, 1.28) + .28)));
      row.push({ x: p[0], z: p[1], w: w + .02, d, st: rad < 16 ? 1 : st, th: -m + rr(-.05, .05), r, a0: a, a1: a + da, zone }); a += da + (R() < .14 ? 1.5 / rad : -.004);
    }
    row.forEach((h, i) => { const q = row[i - 1], n = row[i + 1], top = v => Yg(v.x, v.z) + v.st * 2.85, bl = {}; if (q && h.a0 - q.a1 < .02) bl[3] = top(q); if (n && n.a0 - h.a1 < .02) bl[1] = top(n); zone = h.zone; house(h.x, h.z, h.w, h.d, h.st, h.th, true, h.r, bl); });
  }
  // paving
  function strip(pts, w, m, C, lift) { let L = 0; for (let i = 1; i < pts.length; i++) { const A = pts[i - 1], B = pts[i], P = pts[Math.max(0, i - 2)], N = pts[Math.min(pts.length - 1, i + 1)], nA = nrm(P, B), nB = nrm(A, N), l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (blocked((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 1.2)) { L += l; continue; } zone = zOf(Math.atan2(A[0], -A[1]));
      const O = Fr(0, 0, 0, 0), e = (Q, n, s) => { const x = Q[0] + n[0] * s, z = Q[1] + n[1] * s; return [x, Yg(x, z) + lift, z]; }, k = SC[m]; for (const [s0, s1, c] of [[-w / 2, 0, 1], [0, w / 2, 1]]) quad(m, O, [e(A, nA, s0), e(A, nA, s1), e(B, nB, s1), e(B, nB, s0)].map(t => t), [[s0 * k, L * k], [s1 * k, L * k], [s1 * k, (L + l) * k], [s0 * k, (L + l) * k]], C.map(t => t * c)); L += l; } }
  function nrm(A, B) { const dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; }
  for (const r of LANES) { design.lanes++; const p = []; for (let a = -1.4; a <= 1.4; a += 1.25 / r) p.push(polar(r + .35 * Math.sin(a * 7 + r), a)); strip(p, 2.5, 'cob', [1.16, 1.02, .84], .07); for (let a = -1.3, i = 0; a < 1.35; a += 10.5 / r, i++) { const q = polar(r + 1.18, a); if (!blocked(q[0], q[1], .9) && Math.abs(a - st0(r)) * r > 2.2) post(q[0], q[1], a); } }
  function post(x, z, a) { zone = zOf(Math.atan2(x, -z)); const F = Fr(x, Yg(x, z), z, -a); box('plain', F, 0, -.2, 0, .085, 2.75, .085, 0x2a2523); lantern(F, 0, 2.55, 0); lamps.push([x, F.y + 2.6, z, .62]); }
  { // the street goes down in real steps
    let L = 0; for (let r = 11.6; r < 58; r += .62) { const a = st0(r), a2 = st0(r + .62), p = polar(r, a), q = polar(r + .62, a2); if (blocked(p[0], p[1], 1.4)) continue; zone = 'C'; const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, F = Fr(mx, Yg(mx, mz) + .13, mz, Math.atan2(p[0] - q[0], p[1] - q[1])); box('cob', F, 0, -.42, 0, 2.6, .42, .66 + .05, [1.2, 1.07, .9], { j: L }); L += .37; if (Math.round((r - 11.6) / .62) % 11 === 5) { const s = r % 2 < 1 ? 1 : -1, c = at(F, s * 1.42, 0, 0); post(c[0], c[2], a); } } }
  // gardens in the gaps, trees along the lanes
  zone = 'C'; let nt = 0; for (const g of gaps) { zone = zOf(Math.atan2(g[0], -g[1])); if (reliefAt(g[0], g[1]) > 2) continue; if (nt++ % 3 === 2) poplar(g[0], g[1], rr(7, 10)); else tree(g[0] + rr(-.6, .6), g[1] + rr(-.6, .6), rr(3.6, 5.2), R() < .38); const s = polar(Math.hypot(...g) - 1.6, Math.atan2(g[0], -g[1]) + .04); blob(s[0], Yg(...s) + .35, s[1], .7, .5, pick(LEAF)); }
  const free = (x, z, q) => !houses.some(F => Math.hypot(F.x - x, F.z - z) < q);
  for (let i = 0; i < 260; i++) { const a = rr(-1.45, 1.45), r = 12 + 62 * Math.sqrt(R()), p = polar(r, a); if (reliefAt(...p) > 5 || !free(p[0], p[1], 5.2) || LANES.some(l => Math.abs(l - r) < 1.9) || Math.abs(a - st0(r)) * r < 2.4) continue; zone = zOf(a); const y = Math.max(Yg(...p), ctx.ground(...p) + reliefAt(...p) - .1), k = R(); if (k < .34 && reliefAt(...p) < .8 && r > 15) tree(p[0], p[1], rr(3.4, 5), R() < .4); else blob(p[0], y + .2, p[1], rr(.4, .95), rr(.3, .6), pick(LEAF)); }
  // ---- the ground at the visitor's feet: earth, finer than the valley's own mesh
  { const nA = 76, nR = 40; for (const [z0, i0, i1] of [['L', 0, 24], ['C', 24, 52], ['R', 52, nA]]) { zone = z0; const B = G('earth'), k0 = B.p.length / 3; for (let j = 0; j <= nR; j++) for (let i = i0; i <= i1; i++) { const r = 8.5 * Math.pow(70 / 8.5, j / nR), a = -1.56 + 3.12 * i / nA, [x, z] = polar(r, a), y = Yg(x, z) - (j === nR || i === 0 || i === nA ? .5 : 0), e = .4, nx = Yg(x - e, z) - Yg(x + e, z), nz = Yg(x, z - e) - Yg(x, z + e), l = Math.hypot(nx, 2 * e, nz), k = .82 + .16 * Math.sin(x * .31 + 1.7 * Math.sin(z * .23)) + .1 * R(), gr = sstep(.1, .9, Math.sin(x * .17 + z * .11) + Math.sin(z * .27 - x * .08) - .15); B.p.push(x, y, z); B.n.push(nx / l, 2 * e / l, nz / l); B.u.push(x * .3, z * .3); B.c.push(lerp(1.28, .80, gr) * k, lerp(1.10, .92, gr) * k, lerp(.84, .50, gr) * k); }
      const n = i1 - i0 + 1; for (let j = 0; j < nR; j++) for (let i = 0; i < n - 1; i++) { const t = k0 + j * n + i; B.ix.push(t, t + 1, t + n + 1, t, t + n + 1, t + n); } } }
  // ---- the mosque, and the rest of the town further down the valley
  zone = 'F';
  function mosque(x, z, k) { seg = 6; const y = ctx.ground(x, z), F = Fr(x, y, z, .16), C = col3(0xf3e6d2), lead = [col3(0x9b9a94), col3(0x92918c)]; F.lod = 2; design.farHouses++; houses.push(F);
    block(F, 11 * k, 11 * k, 0, 7.4 * k, { C, near: true, base: 2.5, roof: 'flat', ph: .35, door: true });
    const dome = (a, b, c, r, n, drum) => { if (drum) for (let i = 0; i < n; i++) { const t0 = i * TAU / n, t1 = (i + 1) * TAU / n, P = (t, h) => [a + r * 1.03 * Math.sin(t), b + h, c + r * 1.03 * Math.cos(t)]; quad('stone', F, [P(t0, 0), P(t1, 0), P(t1, drum), P(t0, drum)], [[t0, 0], [t1, 0], [t1, drum * .5], [t0, drum * .5]], C); }
      const m = 7; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const P = (u, v) => { const t = u * TAU / n, f = v * PI / 2 / m; return [a + r * Math.sin(t) * Math.cos(f), b + (drum || 0) + r * .86 * Math.sin(f), c + r * Math.cos(t) * Math.cos(f)]; }, q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; quad('plain', F, j === m - 1 ? q.slice(0, 3) : q, [[0, 0], [1, 0], [1, 1], [0, 1]], lead[i % 2]); }
      box('plain', F, a, b + (drum || 0) + r * .84, c, .12, r * .32, .12, 0xc9a050); };
    dome(0, 7.4 * k, 0, 4.5 * k, 20, 1.5 * k); for (const s of [-1, 1]) for (const t of [-1, 1]) dome(s * 4.1 * k, 7.4 * k, t * 4.1 * k, 1.15 * k, 8, .5);
    const Fp = sub(F, 0, 0, 7.4 * k); Fp.lod = 2; block(Fp, 11 * k, 3.7 * k, 0, 4.0 * k, { C, near: true, base: 2.5, roof: 'flat', ph: .2 }); for (const s of [-1, 0, 1]) { const D = F; dome(s * 3.5 * k, 4.0 * k, 7.4 * k, 1.5 * k, 10, .25); } }
  for (const [x, z, k] of ctx.mosques) mosque(x, z, k);
  const far = []; for (let row = 0; row < 11; row++) { const rad = 72 + row * 15.5; let a = -1.3 + R() * .1; while (a < 1.3) { const w = rr(5.5, 9.5), da = w / rad, r = rad + rr(-3, 3) + 3 * Math.sin(a * 5 + row), p = polar(r, a + da / 2), d = rr(5.5, 7.5); a += da + (R() < .22 ? rr(2, 9) / rad : rr(-.2, .5) / rad); if (R() < .16 || [-.5, .5].some(t => blocked(...polar(r + t * d, a - da / 2), 1.2)) || ctx.mosques.some(q => Math.hypot(q[0] - p[0], q[1] + 3 - p[1]) < 14)) { if (R() < .3 && row < 6 && !blocked(...p, .5)) poplar(p[0], p[1], rr(8, 12)); continue; } house(p[0], p[1], w, d, R() < .3 ? 1 : R() < .8 ? 2 : 3, -a + rr(-.2, .2), false, r); } }
  // ---- shade and lamplight for every vertex, then the meshes
  const hAt = (x, z) => { const i = Math.floor((x - HX) / HS), j = Math.floor((z - HZ) / HS); return i < 0 || j < 0 || i >= HN || j >= HN ? -99 : Hh[j * HN + i]; }, DIR = Array.from({ length: 10 }, (_, i) => [Math.sin(i * TAU / 10), Math.cos(i * TAU / 10)]), RD = [.7, 1.5, 2.8, 5];
  const ao = (x, y, z, nx, ny, nz) => { let s = 0, w = 0; for (const [dx, dz] of DIR) { const f = nx * dx + nz * dz, k = Math.max(0, ny) + Math.max(0, f); if (k < .05) continue; let t = 0; for (const r of RD) { const h = hAt(x + nx * .45 + dx * r, z + nz * .45 + dz * r) - y; if (h > .05) t = Math.max(t, h / Math.hypot(h, r)); } s += k * (1 - t * (ny > .5 ? t * .5 + .5 : .85)); w += k; } const g = w ? s / w : .6; return .26 + .74 * g; };
  GV.village = []; const all = [];
  for (const [key, B] of Object.entries(bk)) {
    const n = B.p.length / 3, O = new Float32Array(n), L = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = B.p[i * 3], y = B.p[i * 3 + 1], z = B.p[i * 3 + 2], a = B.n[i * 3], b = B.n[i * 3 + 1], c = B.n[i * 3 + 2]; O[i] = ao(x, y, z, a, b, c);
      let l = 0; for (const q of lamps) { const dx = q[0] - x, dz = q[2] - z; if (dx * dx + dz * dz > 90) continue; const dy = q[1] - y, d2 = dx * dx + dy * dy + dz * dz + .6, k = (dx * a + dy * b + dz * c) / Math.sqrt(d2); l += q[3] * Math.max(0, k * .8 + .2) * 2.6 / d2; } L[i] = l / (1 + l * 1.1); }
    const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', B.p, 3], ['normal', B.n, 3], ['uv', B.u, 2], ['color', B.c, 3], ['aO', O, 1], ['aL', L, 1]]) g.setAttribute(k, new THREE.BufferAttribute(v instanceof Float32Array ? v : new Float32Array(v), s)); g.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(B.ix, 1) : new THREE.Uint16BufferAttribute(B.ix, 1)); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, M[B.m]); m.name = 'gvVillage' + key; m.userData.bakeMe = false; m.userData.zone = key[0];
    // how high this part reaches at each distance: the parapet hides most of it from the seats indoors
    const top = new Float32Array(48).fill(-999); for (let i = 0; i < n; i++) { const k = Math.min(47, Math.floor(Math.hypot(B.p[i * 3], B.p[i * 3 + 2]) / 5)); top[k] = Math.max(top[k], B.p[i * 3 + 1]); } m.userData.top = top;
    scene.add(m); GV.village.push(m); all.push(m);
  }
  design.lampPosts = lamps.length; GV.townAt = houses;
}
// Which parts can show over the parapet from this eye? (Its front is 5.4 m out and .63 high, the sides 5.2 and 1.02.)
function gvVillageCull() {
  const e = camera.position; if (!GV.village) return;
  let m = -9; if (e.z > -5.2 && e.z < 7 && Math.abs(e.x) < 5) { const f = (.60 - e.y - .06) / (e.z + 5.42), s = (1.0 - e.y - .06) / (5.2 - Math.abs(e.x)); m = Math.min(f, s); if (e.z > .6) m = f; }
  const q = Math.hypot(e.x, e.z) + .5;
  for (const o of GV.village) { let v = m < -8 || !GV.ready; const t = o.userData.top; for (let k = 0; !v && k < 48; k++) if (t[k] > -900 && t[k] > e.y + .06 + m * (k * 5 + 5 + q)) v = true; o.visible = v; }
}
// The sun's own shadow map for the village: a flat-lit twin scene, drawn once for each .35 degrees the sun moves.
function gvVsInit() {
  const S = GV.vs = { s: new THREE.Scene(), cam: new THREE.OrthographicCamera(-58, 58, 58, -58, 1, 900), dir: new THREE.Vector3(), rt: new THREE.WebGLRenderTarget(1536, 1536, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }) };
  S.rt.texture.generateMipmaps = false;
  const m = new THREE.ShaderMaterial({ name: 'gvVsDepth', side: THREE.DoubleSide, vertexShader: 'varying float vZ; void main(){ gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); vZ=gl_Position.z*.5+.5; }', fragmentShader: 'varying float vZ; void main(){ vec4 r=fract(clamp(vZ,0.,.9999)*vec4(1.,255.,65025.,0.)); r.xyz-=r.yzz*vec3(1./255.,1./255.,0.); gl_FragColor=vec4(r.xyz,1.); }' });
  scene.traverse(o => { if (o.isMesh && (/^gvVillage[LCRM]:/.test(o.name) && !/pane/.test(o.name) || /^gvValley\d:gvBasin/.test(o.name) || /^static:gv(Tuff|Stone)$/.test(o.name))) { const t = new THREE.Mesh(o.geometry, m); t.frustumCulled = false; t.matrixAutoUpdate = false; S.s.add(t); } });
  GV.vsU.tVS.value = S.rt.texture; GV.vsU.uVSpx.value = 1 / 1536;
}
function gvVsStep() {
  const S = GV.vs; if (!S) return; const d = SHU.uSunDir.value; if (d.y < .004) { GV.vsU.uVS.value = 0; return; }
  if (S.dir.dot(d) > .99998 && GV.vsU.uVS.value) return;
  S.dir.copy(d); const c = new THREE.Vector3(0, -12, -34); S.cam.position.copy(c).addScaledVector(d, 420); S.cam.up.set(0, 1, 0); S.cam.lookAt(c); S.cam.updateMatrixWorld(); S.cam.updateProjectionMatrix();
  GV.vsU.uVSM.value.multiplyMatrices(S.cam.projectionMatrix, S.cam.matrixWorldInverse);
  const xr = renderer.xr.enabled, rt = renderer.getRenderTarget(), au = renderer.autoClear, sh = renderer.shadowMap.autoUpdate, cc = renderer.getClearColor(new THREE.Color()).clone(), ca = renderer.getClearAlpha(), tm = renderer.toneMapping;
  renderer.xr.enabled = false; renderer.shadowMap.autoUpdate = false; renderer.autoClear = true; renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(0xffffff, 1); renderer.setRenderTarget(S.rt); renderer.clear(); renderer.render(S.s, S.cam);
  renderer.setRenderTarget(rt); renderer.setClearColor(cc, ca); renderer.toneMapping = tm; renderer.autoClear = au; renderer.shadowMap.autoUpdate = sh; renderer.xr.enabled = xr; GV.vsU.uVS.value = 1;
}
