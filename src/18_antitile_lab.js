// ===================== 18 GRAPHICS LAB: opt-in stochastic material anti-tiling =====================
// Experiment 01. Only organic repeatable opaque tangent-space PBR surfaces. WebGL2 only.
// No new texture assets, geometry, lighting or renderer-wide changes.
const LAB_AT_GLSL = `
// Stable triangular lattice, three translated samples. No rotating tangent frames.
// All derivatives are taken before cell-dependent control flow.
uniform float uLabAT;
vec2 labATOffset(vec2 p) {
  p = mod(p, 289.0);
  vec3 h = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  h += dot(h, h.yzx + 33.33);
  return fract((h.xx + h.yz) * h.zy);
}
void labATBasis(vec2 uv, out vec3 w, out vec2 a, out vec2 b, out vec2 c) {
  vec2 q = vec2(uv.x - uv.y * 0.577350269, uv.y * 1.154700538) * 0.8;
  vec2 i = floor(q), f = fract(q);
  b = labATOffset(i + vec2(1.0, 0.0));
  c = labATOffset(i + vec2(0.0, 1.0));
  if (f.x + f.y <= 1.0) {
    a = labATOffset(i);
    w = vec3(1.0 - f.x - f.y, f.x, f.y);
  } else {
    a = labATOffset(i + 1.0);
    w = vec3(f.x + f.y - 1.0, 1.0 - f.y, 1.0 - f.x);
  }
  w = max(w, 0.0);
  w = w*w*w;
  w /= max(dot(w, vec3(1.0)), 1e-6);
}
vec4 labATData(sampler2D tex, vec2 uv, vec2 dx, vec2 dy, vec3 w, vec2 a, vec2 b, vec2 c) {
  if (uLabAT < 0.5) return texture2D(tex, uv);
  return w.x * textureGrad(tex, uv+a, dx, dy) + w.y * textureGrad(tex, uv+b, dx, dy) + w.z * textureGrad(tex, uv+c, dx, dy);
}
vec4 labATColor(sampler2D tex, vec2 uv, vec2 dx, vec2 dy, vec3 w, vec2 a, vec2 b, vec2 c) {
  if (uLabAT < 0.5) return mapTexelToLinear(texture2D(tex, uv));
  return w.x * mapTexelToLinear(textureGrad(tex, uv+a, dx, dy)) + w.y * mapTexelToLinear(textureGrad(tex, uv+b, dx, dy)) + w.z * mapTexelToLinear(textureGrad(tex, uv+c, dx, dy));
}
`;

function labATPatchShader(fs, chunks) {
  const args = 'vUv, labDx, labDy, labW, labA, labB, labC';
  const map = chunks.map_fragment;
  const rough = chunks.roughnessmap_fragment;
  const normal = chunks.normal_fragment_maps;
  const mapRead = /texture2D\(\s*map\s*,\s*vUv\s*\)/;
  const decode = /texelColor\s*=\s*mapTexelToLinear\(\s*texelColor\s*\)\s*;/;
  const roughRead = /texture2D\(\s*roughnessMap\s*,\s*vUv\s*\)/;
  const normalRead = /texture2D\(\s*normalMap\s*,\s*vUv\s*\)/g;
  const includes = ['map_fragment', 'roughnessmap_fragment', 'normal_fragment_maps'];
  if (!includes.every(k => fs.includes('#include <' + k + '>')) ||
      !mapRead.test(map) || !decode.test(map) || !roughRead.test(rough) ||
      !/texture2D\(\s*normalMap\s*,\s*vUv\s*\)/.test(normal)) {
    throw new Error('Graphics Lab: unsupported material shader layout');
  }
  const setup = 'vec2 labDx = dFdx(vUv), labDy = dFdy(vUv), labA, labB, labC;\n' +
    'vec3 labW;\nlabATBasis(vUv, labW, labA, labB, labC);\n' +
    'vec4 labN = labATData(normalMap, ' + args + ');\n';
  // Existing Toksvig sample in patchStd uses the same blended normal, without a second texture read.
  fs = fs.replace(normalRead, 'labN');
  fs = fs.replace('#include <map_fragment>', setup + map.replace(mapRead, 'labATColor(map, ' + args + ')').replace(decode, ''));
  fs = fs.replace('#include <roughnessmap_fragment>', rough.replace(roughRead, 'labATData(roughnessMap, ' + args + ')'));
  fs = fs.replace('#include <normal_fragment_maps>', normal.replace(normalRead, 'labN'));
  return fs;
}
function labATInstall(mat) {
  // On this branch, ordinary app loads remain unchanged. Use ?antitile=0 or ?antitile=1
  // before the place hash to opt in; both modes compile the same program before entering XR.
  const mode = new URLSearchParams(window.location.search).get('antitile');
  if ((mode !== '0' && mode !== '1') || !renderer.capabilities.isWebGL2 || !mat ||
      mat.transparent || mat.alphaTest > 0 || mat.normalMapType !== THREE.TangentSpaceNormalMap ||
      ![mat.map, mat.normalMap, mat.roughnessMap].every(t => t && t.wrapS === THREE.RepeatWrapping && t.wrapT === THREE.RepeatWrapping)) return false;
  const state = window.__labAT || (window.__labAT = {
    uniform: { value: Number(mode) },
    set(on) { this.uniform.value = on ? 1 : 0; },
    installed: []
  });
  if (mat.userData.labAT) return true;
  mat.userData.labAT = true;
  const compile = mat.onBeforeCompile, key = mat.customProgramCacheKey;
  mat.onBeforeCompile = function(sh, r) {
    compile.call(this, sh, r);
    try {
      const fs = labATPatchShader(sh.fragmentShader, THREE.ShaderChunk);
      sh.uniforms.uLabAT = state.uniform;
      sh.fragmentShader = LAB_AT_GLSL + fs;
    } catch (e) {
      console.error(e);
      // Fail closed to the original shader, not a partially patched shader.
    }
  };
  mat.customProgramCacheKey = function() { return key.call(this) + ':labAT1'; };
  mat.needsUpdate = true;
  if (!state.installed.includes(mat.name)) state.installed.push(mat.name);
  return true;
}
