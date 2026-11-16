// ===================== 17 LIFE: birds, fireflies =====================
const LIFE = { frig: null, gull: null, fire: null };
function birdGeo(kind) {
  const F = kind === 'frigate', s = F ? 1.1 : 0.66, pos = [], wing = [];
  const tri = (a, b, c) => { for (const p of [a, b, c]) { pos.push(p[0] * s, p[1] * s, p[2] * s); wing.push(Math.abs(p[0])); } };
  const nose = [0, 0, F ? -0.5 : -0.42], tailC = [0, 0, F ? 0.35 : 0.3];
  tri(nose, [0.06, 0, 0], tailC); tri(nose, tailC, [-0.06, 0, 0]);
  for (const sg of [1, -1]) {
    const rf = [0, 0.01, -0.14], rb = [0, 0.01, 0.16], el = [sg * (F ? 0.5 : 0.48), 0.06, F ? -0.06 : -0.04], tip = [sg * 1.0, -0.02, F ? 0.38 : 0.2], tb = [sg * (F ? 0.45 : 0.42), 0.04, F ? 0.14 : 0.12];
    tri(rf, el, rb); tri(rb, el, tb); tri(el, tip, tb);
    if (F) tri(tailC, [sg * 0.12, 0, 0.62], [sg * 0.02, 0, 0.36]); else tri(tailC, [sg * 0.1, 0, 0.42], [0, 0, 0.42]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aWing', new THREE.Float32BufferAttribute(wing, 1)); g.computeVertexNormals(); return g;
}
function birdMat(name, colr, flapW, flapA) {
  const m = new THREE.MeshStandardMaterial({ color: col(colr), roughness: 0.85, side: THREE.DoubleSide }); m.name = name;
  return patchStd(m, { key: name, noWet: true, extraUniforms: { uFlapW: { value: flapW }, uFlapA: { value: flapA } }, vertPars: 'attribute float aWing; uniform float uFlapW; uniform float uFlapA; uniform float uTime;\n',
    vertMain: '{ vec3 ip=vec3(0.0);\n#ifdef USE_INSTANCING\nip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);\n#endif\nfloat ph=dot(ip,vec3(0.31,0.17,0.23)); float g=0.35+0.65*smoothstep(-0.3,0.5,sin(uTime*0.45+ph*1.7)); transformed.y+=sin(uTime*uFlapW+ph)*aWing*aWing*uFlapA*g; transformed.y-=aWing*0.04; }' });
}
function buildLife() {
  RNG = mulberry32(808);
  LIFE.frigD = []; for (let i = 0; i < 6; i++) LIFE.frigD.push({ c: [rnd(-40, 30), rnd(38, 70), rnd(-140, -60)], r: rnd(18, 40), w: rnd(0.12, 0.2) * (rnd() < 0.5 ? 1 : -1), ph: rnd(TAU) });
  LIFE.gullD = []; for (let i = 0; i < 5; i++) LIFE.gullD.push({ off: rnd(0, 400), v: rnd(7, 10), h: rnd(3.5, 8), dz: rnd(4, 14), ph: rnd(TAU), dir: rnd() < 0.5 ? 1 : -1 });
  LIFE.frig = new THREE.InstancedMesh(birdGeo('frigate'), birdMat('frigBird', 0x1c1a1c, 3.0, 0.08), 6); LIFE.gull = new THREE.InstancedMesh(birdGeo('gull'), birdMat('gullBird', 0xe8e6e0, 8.5, 0.32), 5);
  for (const m of [LIFE.frig, LIFE.gull]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; scene.add(m); }
  const N = 110, p = new Float32Array(N * 3), ph = new Float32Array(N); const src = INST.fol.concat(INST.hib).filter(b => Math.abs(b[0]) < 60 && b[2] > -2 && b[2] < 62);
  for (let i = 0; i < N; i++) { const b = pick(src); p.set([b[0] + rnd(-1.5, 1.5), b[1] + rnd(0.4, 2.4), b[2] + rnd(-1.5, 1.5)], i * 3); ph[i] = rnd(TAU * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
  LIFE.fireOn = { value: 0 };
  LIFE.fire = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uTime: SHU.uTime, uScale: HALO_SCALE, uOn: LIFE.fireOn }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute float aPh; uniform float uTime; uniform float uScale; uniform float uOn; varying float vB;\nvoid main(){ vec3 p=position+vec3(sin(uTime*0.31+aPh)*0.7,sin(uTime*0.53+aPh*2.0)*0.35,cos(uTime*0.27+aPh)*0.7); vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; vB=pow(max(sin(uTime*(1.1+fract(aPh)*0.9)+aPh*5.0),0.0),6.0)*uOn; gl_PointSize=vB>0.01?clamp(0.09*uScale/max(-mv.z,0.1),1.5,22.0):0.0; }',
    fragmentShader: 'varying float vB; void main(){ vec2 d=gl_PointCoord-0.5; float r=length(d)*2.0; if(r>1.0) discard; gl_FragColor=vec4(vec3(0.72,1.0,0.32)*(exp(-r*r*8.0)*1.4)*vB,1.0); }' }));
  LIFE.fire.frustumCulled = false; LIFE.fire.renderOrder = 6; scene.add(LIFE.fire);
}
const _bo = new THREE.Object3D(), _bt = new THREE.Vector3();
function lifeUpdate() {
  if (!LIFE.frig) return; const t = ENV.time, day = sstep(-6, -1, ENV.el);
  LIFE.frigD.forEach((b, i) => { const a = b.ph + t * b.w, x = b.c[0] + Math.cos(a) * b.r, z = b.c[2] + Math.sin(a) * b.r, y = b.c[1] + Math.sin(a * 0.5 + i) * 4;
    _bo.position.set(x, y, z); _bt.set(x + Math.sin(a) * b.w * 10, y, z - Math.cos(a) * b.w * 10); _bo.lookAt(x - (_bt.x - x), y, z - (_bt.z - z)); _bo.rotateZ(-Math.sign(b.w) * 0.35); _bo.scale.setScalar(day > 0.01 ? 1 : 0.0001); _bo.updateMatrix(); LIFE.frig.setMatrixAt(i, _bo.matrix); });
  LIFE.gullD.forEach((g, i) => { const L = 220, s = ((g.off + t * g.v) % L), x = g.dir > 0 ? s - L / 2 : L / 2 - s, z = shoreZ(clamp(x, -90, 90)) - g.dz + Math.sin(t * 0.4 + g.ph) * 3, y = g.h + Math.sin(t * 0.7 + g.ph) * 1.2;
    _bo.position.set(x, y, z); _bo.lookAt(x - g.dir, y, z); _bo.rotateZ(Math.sin(t * 0.5 + g.ph) * 0.15); _bo.scale.setScalar(day > 0.01 ? 1 : 0.0001); _bo.updateMatrix(); LIFE.gull.setMatrixAt(i, _bo.matrix); });
  LIFE.frig.instanceMatrix.needsUpdate = true; LIFE.gull.instanceMatrix.needsUpdate = true;
  LIFE.fireOn.value = sstep(1, -5, ENV.el) * (1 - ENV.rain) * 1.2;
}

