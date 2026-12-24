// The land: its heights on the processor (heights.js) and the same for shaders.
import * as THREE from 'three';
import { heights } from './heights.js';
export { splitAD, TERRAIN_STEP, TERRAIN_TILE } from './heights.js';

export function terrain(grids) {
  const { GI, GO, within, heightAt } = heights(grids);
  const tex = G => { const t = new THREE.DataTexture(G.F, G.nx, G.nz, THREE.RedFormat, THREE.FloatType); t.needsUpdate = true; return t; };
  let field = null;
  return { GI, GO, within, heightAt,
    get field() { // the same heights for shaders (built when first asked for: after anything that edits the grids)
      return field ??= { js: heightAt,
        uniforms: {
          uHgtI: { value: tex(GI) }, uRectI: { value: new THREE.Vector4(GI.x0, GI.z0, GI.d, 0) }, uNI: { value: new THREE.Vector2(GI.nx, GI.nz) },
          uHgtO: { value: tex(GO) }, uRectO: { value: new THREE.Vector4(GO.x0, GO.z0, GO.d, 0) }, uNO: { value: new THREE.Vector2(GO.nx, GO.nz) },
        },
        glsl: name => /* glsl */`uniform sampler2D uHgtI, uHgtO; uniform vec4 uRectI, uRectO; uniform vec2 uNI, uNO;
  float hgtSample(sampler2D T, vec4 R, vec2 N, vec2 p){
    vec2 g = clamp((p - R.xy) / R.z, vec2(0.0), N - 1.001); ivec2 i = ivec2(floor(g)); vec2 f = g - vec2(i);
    float a = texelFetch(T, i, 0).r, b = texelFetch(T, i + ivec2(1, 0), 0).r;
    float c = texelFetch(T, i + ivec2(0, 1), 0).r, d = texelFetch(T, i + ivec2(1, 1), 0).r;
    return abs(a - d) < abs(b - c) - 0.05 ? a + (f.x >= f.y ? (b - a) * f.x + (d - b) * f.y : (d - c) * f.x + (c - a) * f.y) // splitAD
      : f.x + f.y <= 1.0 ? a + (b - a) * f.x + (c - a) * f.y : d + (c - d) * (1.0 - f.x) + (b - d) * (1.0 - f.y); }
  float ${name}(vec2 p){
    vec2 g = (p - uRectI.xy) / uRectI.z;
    return all(greaterThanEqual(g, vec2(0.0))) && all(lessThanEqual(g, uNI - 1.0)) ? hgtSample(uHgtI, uRectI, uNI, p) : hgtSample(uHgtO, uRectO, uNO, p); }\n` };
    } };
}
