// ===================== 293 TROMBETA BATH: THE PATRONS (flat cut-outs from Ollie's Grok pictures, lit by the room's own lights) =====================
// n: name in the atlas; p: where they stand; h: height in metres. They turn about their own axis to face you, and step out of sight if you walk up to them (they are flat).
const TB_PATRONS = [
  { n: 'dj', p: [6.94, 0, 4.3], h: 1.8 }, { n: 'barman', p: [9.0, 0, 0.72], h: 1.83 }, { n: 'curls', p: [8.95, 0, 3.0], h: 1.78 },
  { n: 'bear', p: [9.75, 0, 4.92], h: 1.82 }, { n: 'glass', p: [11.35, 0.6, 4.78], h: 1.86 }, { n: 'pair', p: [10.15, 0, 0.62], h: 1.84 }];
const TB_PATU = { tPat: { value: null }, uPatOn: { value: 1 }, uPatK: { value: 1 } };
function tbCrowd(tex) { TB_PATU.tPat.value = tex; const N = TB_PATRONS.length, pos = [], uv = [], c = [], s = [], ix = [];
  TB_PATRONS.forEach((q, i) => { const r = TB_PAT_R[q.n], w = q.h * r[4]; [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]].forEach(([a, b]) => { pos.push(a * w, b * q.h, 0); uv.push(a < 0 ? r[0] : r[2], b ? r[3] : r[1]); c.push(...q.p); s.push(w, q.h); }); ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aC', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 2)); g.setIndex(ix);
  const m = tbShaderM({ uniforms: TB_PATU, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aC; attribute vec2 aS; uniform float uPatOn; varying vec3 vP; varying vec3 vF; varying vec3 vRt; varying vec2 vUv; varying float vH;
void main(){ vec2 d = cameraPosition.xz - aC.xz; float l = max(length(d), 1e-3); vec3 F = vec3(d.x / l, 0.0, d.y / l), Rt = vec3(F.z, 0.0, -F.x); float k = uPatOn * step(1.15, l);
  vec3 q = aC + (Rt * position.x + vec3(0.0, position.y, 0.0)) * k; vP = q; vF = F; vRt = Rt; vUv = uv; vH = position.y; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); }`,
    fragmentShader: `#include <common>
#include <dithering_pars_fragment>
uniform float uTime; uniform sampler2D tPat; uniform float uPatK; varying vec3 vP; varying vec3 vF; varying vec3 vRt; varying vec2 vUv; varying float vH;
` + GLSL_TBU + `void main(){ vec4 t = texture2D(tPat, vUv); float a = (t.a - 0.5) / max(fwidth(t.a), 1e-3) + 0.5; vec2 e = vec2(0.014, 0.0);
  float aL = textureLod(tPat, vUv - e, 4.5).a, aR = textureLod(tPat, vUv + e, 4.5).a, aU = textureLod(tPat, vUv + vec2(0.0, 0.03), 4.5).a; if (a <= 0.02) discard;
  // the body is rounded off from its own outline, so light from the left lights the left
  vec3 N = normalize(vF * 0.75 + vRt * (aL - aR) * 1.7 + vec3(0.0, 0.12 + 0.5 * (1.0 - aU), 0.0)), D, S, B; tbRoomL(vP, N, N, 1.0, false, D, S); tbRoomL(vP, normalize(-vF * 0.8 + vRt * (aL - aR) * 1.2 + vec3(0.0, 0.35, 0.0)), N, 1.0, false, B, S);
  vec3 al = pow(t.rgb, vec3(2.2)); float edge = smoothstep(0.98, 0.45, min(aL, aR));
  vec3 c = al * (D * 1.15 + uTbZ.rgb * 1.6 + vec3(0.10, 0.055, 0.035)) * mix(0.55, 1.0, smoothstep(0.0, 0.5, vH)) + (0.05 + al * 0.6) * B * edge * 1.3; c *= uPatK;
  float pk = max(c.r, max(c.g, c.b)); c *= pk > 0.45 ? (0.45 + 0.22 * (1.0 - exp(-(pk - 0.45) / 0.22))) / pk : 1.0;   // a beam across a white towel stays cloth
  tbPost(c, vP); gl_FragColor = vec4(c, clamp(a, 0.0, 1.0));` + TB_OUT });
  m.alphaToCoverage = true; m.extensions = { derivatives: true, shaderTextureLOD: true }; const o = tbAdd(new THREE.Mesh(g, m), 'tbHpatrons:x', 0); o.frustumCulled = false; TB.pat = o;
  // a soft contact shade under the feet, or they float
  const sg = []; TB_PATRONS.forEach(q => { const w = q.h * TB_PAT_R[q.n][4]; const pl = new THREE.PlaneGeometry(w * 1.25, 0.62); pl.rotateX(-PI / 2); pl.rotateY(Math.atan2(12 - q.p[0], 3 - q.p[2])); pl.translate(q.p[0], q.p[1] + 0.008, q.p[2]); sg.push(pl); });
  const sh = new THREE.Mesh(mergeGeos(sg), new THREE.ShaderMaterial({ uniforms: TB_PATU, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uPatOn; varying vec2 vUv; void main(){ vec2 d = vUv * 2.0 - 1.0; float r = dot(d, d); gl_FragColor = vec4(0.0, 0.0, 0.0, 0.62 * uPatOn * pow(max(1.0 - r, 0.0), 1.6)); }' })); tbAdd(sh, 'tbHpatshade:x', 1); }
