// The one light model every painted surface shares: two-tone sun and shade, with the sun's shadow map.
import { TOON } from './kit.js';

export const LIGHT = /* glsl */`${TOON}
vec3 light(vec3 col, vec3 n, float open){
  return toonShade(col, n, dot(n, uLightDir), shadowAtN(vWorld, n) * (1.0 - open), uShade);
}`;
