// The season: which colours the trees and the grass wear, and in fall the leaves lying under the trees. Summer is the game as it was drawn:
// its shaders and numbers are untouched, so it looks and costs the same. Everything is settled as the page loads: Settings > Display
// keeps the choice and loads the page again. (?season=fall in the address shows one without keeping it.)
import * as THREE from 'three';
import PRESETS from './foliage-presets.js';
import { GS, GX0, GZ0 } from './ground-paint.js';

export const SEASONS = [['summer', 'Summer'], ['fall', 'Fall']], KEY = 'triton.season';
const asked = () => { try { return new URLSearchParams(location.search).get('season') ?? localStorage.getItem(KEY); } catch { return null; } };
export const SEASON = SEASONS.find(([id]) => id === asked())?.[0] ?? 'summer', FALL = SEASON === 'fall';

// Fall at Yale at its height, after the user's photographs of the Old Campus, a college wall and the campus from above: orange before all, from red-orange
// to amber, a few gold and a few deep red, hardly any still green; pines and yews as ever. [shade, mid, lit] as in foliage-presets.js.
const TURNED = {
  oak: ['#84300f', '#ca521a', '#ee7e2c'], redOak: ['#7c2a10', '#c2481a', '#e96c2a'], elm: ['#8e420f', '#d8701c', '#f59a36'], maple: ['#963310', '#dc501c', '#fa7c2e'],
  plane: ['#86481a', '#cd7424', '#efa342'], linden: ['#9a620e', '#e29f1e', '#fdcd46'], locust: ['#9e6a10', '#e4a622', '#fcd44e'], small: ['#8e3510', '#dc641c', '#fa963a'], dogwood: ['#701f18', '#b23a22', '#de5e36'],
};
const fallen = P => ({ grass: { ...P.grass, dry: ['#6c6844', '#a0985f', '#cbbf8a'] },
  trees: Object.fromEntries(Object.entries(P.trees).map(([k, t]) => [k, TURNED[k] ? { ...t, leaf: TURNED[k], density: t.density * 0.8 } : t])) }); // (some leaves are down: the limbs show through)
export default FALL ? fallen(PRESETS) : PRESETS;

// ---- each tree its own colour: one maple red and its neighbour orange, and one in sixteen still half green (in trees.js treeTint, whose cool tints and greying are for green leaves; evergreens stay. Further off they are laid on yellower, or the blue haze turns the red ones pink)
export const TURN_GLSL = FALL ? /* glsl */`
  if (c.r > c.g) { if (h3 <= 0.94) return c * vec3(1.0, mix(0.8, 1.4, fract(h * 51.7)) * (1.0 + smoothstep(80.0, 700.0, distance(o, cameraPosition.xz))), 0.8) * mix(0.86, 1.12, h2); c = vec3(c.r * 0.5, c.r * 0.38, c.b); }` : '';
const fract = v => v - Math.floor(v);
function turn(c, x, z) { // the same for the leaves under it. (h: trees.js fHash)
  let a = fract(x * 0.1031), b = fract(z * 0.1031), d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33); const h = fract((a + d + b + d) * (a + d));
  return fract(h * 23.71) > 0.94 ? [c.r * 0.75, c.r * 0.5, c.b] : [c.r, c.g * (0.8 + 0.6 * fract(h * 51.7)), c.b * 0.8]; // (a green tree's first leaves come down yellow)
}

// the shade and the light on the far crowns, as tints of their leaves: blue shade on green ones, not on red ones, which it and the blue haze turned pink
export const FAR_MIXES = FALL ? 'vec3(0.7, 0.8, 0.3), vec3(1.4, 1.9, 0.6)' : 'vec3(0.58, 0.7, 0.92), vec3(1.45, 1.3, 1.05)';

// ---- fallen leaves: a map of the painted square, rgb the colour of the leaves that lie there, a how many (0..1)
export const litter = { value: null };
const N = 1024;
export function layLeaves(leaves, A) { // leaves: each kind's leaf colours; A: the trees' pack
  if (!FALL) return;
  const sum = new Float32Array(N * N * 4), px = new Uint8Array(N * N * 4), k = N / GS, mids = leaves.map(l => new THREE.Color(l[1])), out = new THREE.Color();
  for (let i = 0; i < A.x.length; i++) {
    const mid = mids[A.k[i]]; if (mid.r <= mid.g) continue; // evergreen
    const x = A.x[i] / 2, z = A.z[i] / 2, R = (Math.max(A.c[i] / 10, 1.5) * 2 + 6) * k, u = (x - GX0) * k - 0.5, v = (z - GZ0) * k - 0.5, c = turn(mid, x, z);
    for (let j = Math.max(0, Math.ceil(v - R)); j <= Math.min(N - 1, v + R); j++) for (let q = Math.max(0, Math.ceil(u - R)); q <= Math.min(N - 1, u + R); q++) {
      const f = 1 - ((q - u) ** 2 + (j - v) ** 2) / (R * R); if (f <= 0) continue; const w = f * f, o = (j * N + q) * 4;
      sum[o] += c[0] * w; sum[o + 1] += c[1] * w; sum[o + 2] += c[2] * w; sum[o + 3] += w;
    }
  }
  const none = new THREE.Color('#c0702c');
  for (let o = 0; o < sum.length; o += 4) { const w = sum[o + 3]; (w ? out.setRGB(sum[o] / w, sum[o + 1] / w, sum[o + 2] / w) : out.copy(none)).convertLinearToSRGB(); px[o] = out.r * 255; px[o + 1] = out.g * 255; px[o + 2] = out.b * 255; px[o + 3] = 255 * (1 - Math.exp(-2.4 * w)); }
  const t = litter.value = new THREE.DataTexture(px, N, N); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
}
const MAP = /* glsl */`uniform sampler2D uLitter; vec2 litterUv(vec2 p){ return (p - vec2(${GX0}.0, ${GZ0}.0)) / ${GS}.0; }
    float blown(vec2 p, float a){ return max(a, min(1.25 * textureLod(uLitter, litterUv(p), 4.0).a, 0.8)); }`; // (blown: the wind carries them out over the open lawn between the trees)
// how many lie at p: in drifts, not evenly
const DRIFT = /* glsl */`float drift(vec2 p, float a){ return clamp(a * (0.45 + 0.9 * vnoise(p * 0.42 + 17.0)), 0.0, 1.0); }`;

// ... on the ground (ground.js groundMat): single leaves near you, three to a cell of 18 cm, and further off the colour they come to together. On walks and carriageways only right under the trees: elsewhere they are swept.
export const GROUND_LEAVES = FALL ? { head: /* glsl */`${MAP}
    ${DRIFT}
    float leafAt(vec2 p, int k, float much, float soft){ // 0..1: is p on a leaf; each lies whole inside its cell
      vec2 q = turfRot(p) / 0.18 + float(k) * vec2(0.37, 0.61), i = floor(q), f = fract(q) - 0.5; float r = lhash(i, 11 + k * 5);
      if (r > much) return 0.0;
      float a = lhash(i, 12 + k * 5) * 6.2831; f -= vec2(lhash(i, 13 + k * 5), lhash(i, 14 + k * 5)) * 0.2 - 0.1; f = mat2(cos(a), -sin(a), sin(a), cos(a)) * f;
      float w = 0.23 * (1.0 - f.x * f.x / 0.14); return smoothstep(soft, -soft, abs(f.y) - w) * (0.75 + 0.5 * r / max(much, 0.01)); }`,
  main: /* glsl */`
      { vec4 lt = texture2D(uLitter, litterUv(p)); float much = inside ? drift(p, mix(blown(p, lt.a), 0.6 * pow(lt.a, 4.0), paved)) * (1.0 - 0.5 * asph) : 0.0;
        if (much > 0.01) { float close = 1.0 - smoothstep(16.0, 34.0, cd); vec3 leaf = lt.rgb * 0.95;
          col = mix(col, leaf, much * 0.62 * (1.0 - close));
          if (close > 0.0) { float soft = 0.02 + cd * 0.006;
            for (int k = 0; k < 3; k++) { float one = leafAt(p, k, much, soft); col = mix(col, leaf * vec3(0.45 + 0.55 * one, 0.15 + 0.65 * one, 0.6), min(one, 1.0) * close); } } } }` } : { head: '', main: '' };
// ... and on the grass (nature.js grass): in the ring round you some dabs are leaves, lying on the blades where flowers stand in summer; the outer ring's take the colour
export const GRASS_LEAVES = FALL ? { head: `${MAP}\n${DRIFT}`, map: /* glsl */`vec4 lt = textureLod(uLitter, litterUv(wxz), 0.0); float much = drift(wxz, blown(wxz, lt.a));`,
  kind: /* glsl */`if (uFlowers > 0.0 && (lu > 0.5 || fr < much * 0.55)) { if (fr < much * 0.55 && cover > 0.9) { kind = 3.0; baseY = h * 0.8; h = 0.07 + 0.04 * aRand.y; w = 0.05 + 0.025 * aRand.z; } } else `,
  lie: `if (kind > 2.5) th = 1.2;`, tint: `if (uFlowers == 0.0) body = mix(body, lt.rgb * 0.95, much * 0.62);`, colour: `if (kind > 2.5) vBody = vRootC = vTipC = lt.rgb * vec3(0.55 + 0.6 * aRand.z, 0.4 + 0.75 * aRand.z, 0.6);` } : { head: '', map: '', kind: '', lie: '', tint: '', colour: '' };
