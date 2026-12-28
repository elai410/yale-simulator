// The season: which colours the trees and the grass wear, the fallen leaves of fall, the snow of winter, the blossom of spring. Summer is the game as it was drawn:
// its shaders and numbers are untouched, so it looks and costs the same. Everything is settled as the page loads: Settings > Display
// keeps the choice and loads the page again. (?season=fall in the address shows one without keeping it.)
import * as THREE from 'three';
import PRESETS from './foliage-presets.js';
import { GS, GX0, GZ0 } from './ground-paint.js';

export const SEASONS = [['spring', 'Spring'], ['summer', 'Summer'], ['fall', 'Fall'], ['winter', 'Winter']], KEY = 'triton.season';
const asked = () => { try { return new URLSearchParams(location.search).get('season') ?? localStorage.getItem(KEY); } catch { return null; } };
export const SEASON = SEASONS.find(([id]) => id === asked())?.[0] ?? 'summer', FALL = SEASON === 'fall', WINTER = SEASON === 'winter', SPRING = SEASON === 'spring';

// Fall at Yale at its height, after the user's photographs of the Old Campus, a college wall and the campus from above: orange before all, from red-orange
// to amber, a few gold and a few deep red, hardly any still green; pines and yews as ever. [shade, mid, lit] as in foliage-presets.js.
const TURNED = {
  oak: ['#84300f', '#ca521a', '#ee7e2c'], redOak: ['#7c2a10', '#c2481a', '#e96c2a'], elm: ['#8e420f', '#d8701c', '#f59a36'], maple: ['#963310', '#dc501c', '#fa7c2e'],
  plane: ['#86481a', '#cd7424', '#efa342'], linden: ['#9a620e', '#e29f1e', '#fdcd46'], locust: ['#9e6a10', '#e4a622', '#fcd44e'], small: ['#8e3510', '#dc641c', '#fa963a'], dogwood: ['#701f18', '#b23a22', '#de5e36'],
};
// Spring, the last week of April: the young leaves are still small and yellow-green, the little trees all in flower, the lawns their greenest
const YOUNG = {
  oak: ['#4f9030', '#8cc746', '#c8ec7c'], redOak: ['#589234', '#96c84c', '#cfec82'], elm: ['#4a9230', '#80c846', '#bdec7c'], maple: ['#4c9434', '#82c84a', '#bfec80'],
  plane: ['#559638', '#90cc54', '#ccee8c'], linden: ['#4a9236', '#7cc84a', '#b8ec7c'], locust: ['#5e9c34', '#9ad24c', '#d4f086'], small: ['#cf6f9c', '#f29cc0', '#ffd3e4'], dogwood: ['#cf93b0', '#f6c6d8', '#fff0f4'],
};
// Winter: twigs and no leaves (trees.js crownTexture 'twig'), snow over everything that faces up
const BARE = ['#5a5452', '#857d7a', '#a8a09d'], KINDS = Object.keys(TURNED);
const dress = (P, grass, f) => ({ grass: { ...P.grass, ...grass(P.grass) }, trees: Object.fromEntries(Object.entries(P.trees).map(([k, t]) => [k, KINDS.includes(k) ? { ...t, ...f(t, k) } : t])) });
const SNOWY = ['#b4c2da', '#dde5f0', '#f6f9ff'];
export default FALL ? dress(PRESETS, () => ({ dry: ['#6c6844', '#a0985f', '#cbbf8a'] }), (t, k) => ({ leaf: TURNED[k], density: t.density * 0.8 })) // (some leaves are down: the limbs show through)
  : SPRING ? dress(PRESETS, () => ({ lush: ['#3f8a34', '#72bd48', '#a6de72'], dry: ['#5c8a3c', '#93bd58', '#c4de8c'] }), (t, k) => ({ leaf: YOUNG[k], density: t.density * (k === 'small' || k === 'dogwood' ? 1 : 0.7) }))
  : WINTER ? dress(PRESETS, G => ({ lush: SNOWY, dry: SNOWY, near: { ...G.near, spacing: 2, bladeH: 0.01, flowers: 0, stalks: 0 }, far: { ...G.far, spacing: 2, bladeH: 0.01 } }), t => ({ leaf: BARE, leafTex: 'twig', density: t.density * 0.48, leafSize: t.leafSize * 1.25, shadow: 0.3, puff: 0.1 }))
  : PRESETS;

// In spring most of the lower street and garden trees, and a quarter of the middling ones, are ones that flower: cherries, magnolias, pears, crab apples. (A: the trees' pack, h its heights in dm, each the step from the one before)
export function blossom(A) {
  if (!SPRING) return;
  for (let i = 0, dm = 0; i < A.x.length; i++) { dm += A.dh[i]; if (A.k[i] < 7 && (i * 0.6180339887) % 1 < (dm < 125 ? 0.75 : dm < 230 ? 0.35 : 0)) A.k[i] = i % 5 < 3 ? 7 : 8; }
}

// ---- each tree its own colour: one maple red and its neighbour orange, and one in sixteen still half green (in trees.js treeTint, whose cool tints and greying are for green leaves; evergreens stay. Further off they are laid on yellower, or the blue haze turns the red ones pink)
export const TURN_GLSL = FALL ? /* glsl */`
  if (c.r > c.g) { if (h3 <= 0.94) return c * vec3(1.0, mix(0.8, 1.4, fract(h * 51.7)) * (1.0 + smoothstep(80.0, 700.0, distance(o, cameraPosition.xz))), 0.8) * mix(0.86, 1.12, h2); c = vec3(c.r * 0.5, c.r * 0.38, c.b); }`
  : SPRING ? /* glsl */`
  if (c.r > c.g) return mix(c, vec3(0.95, 0.9, 0.9), h3 > 0.62 ? 0.8 : 0.0) * mix(0.94, 1.08, h2); // pink ones and white ones
  return c * mix(vec3(1.03, 1.02, 0.85), vec3(0.86, 1.0, 1.0), h) * mix(0.9, 1.1, h2);`
  : WINTER ? /* glsl */`
  if (c.r > c.g) return c * mix(0.86, 1.1, h2);` : '';
const fract = v => v - Math.floor(v);
function turn(c, x, z) { // the same for the leaves under it. (h: trees.js fHash)
  if (SPRING) return [c.r, c.g, c.b];
  let a = fract(x * 0.1031), b = fract(z * 0.1031), d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33); const h = fract((a + d + b + d) * (a + d));
  return fract(h * 23.71) > 0.94 ? [c.r * 0.75, c.r * 0.5, c.b] : [c.r, c.g * (0.8 + 0.6 * fract(h * 51.7)), c.b * 0.8]; // (a green tree's first leaves come down yellow)
}

// the shade and the light on the far crowns, as tints of their leaves: blue shade on green ones, not on red ones, which it and the blue haze turned pink
export const FAR_MIXES = FALL ? 'vec3(0.7, 0.8, 0.3), vec3(1.4, 1.9, 0.6)' : SPRING ? 'vec3(0.72, 0.76, 0.8), vec3(1.3, 1.25, 1.1)' : WINTER ? 'vec3(0.8, 0.84, 0.95), vec3(1.2, 1.2, 1.2)' : 'vec3(0.58, 0.7, 0.92), vec3(1.45, 1.3, 1.05)';

// ---- snow, on whatever faces up. SNOW: the function, for a shader that has TOON; snow(): its call (without snow, the colour itself)
const WHITE = 'vec3(0.96, 1.0, 1.1)'; // (past white: the winter sky is always clouded, and dims it)
export const SNOW = WINTER ? /* glsl */`
vec3 snowOn(vec3 col, vec3 n, vec3 wp){ return mix(col, ${WHITE}, smoothstep(0.3, 0.5, n.y + 0.5 * (brushAt(wp).b - 0.42))); }` : '';
export const snow = (col, n) => WINTER ? `snowOn(${col}, ${n}, vWorld)` : col;
// ... on the evergreens, by the bough; bare crowns have less, and it lies on their twigs too (r: how light the leaf card is here)
export const CROWN_SNOW = WINTER ? /* glsl */`
vec3 crownSnow(vec3 c, vec3 alb, vec3 n, float sh, float r, vec3 wp){ float bare = step(alb.g, alb.r); return mix(c, toonShadeW(${WHITE}, n, dot(n, uLightDir), sh, 0.58, wp), smoothstep(0.1, 0.45, n.y + 0.5 * r - 0.25) * mix(1.0, 0.6, bare)); }` : '';
export const crownSnow = (c, alb, n, sh, r) => WINTER ? `crownSnow(${c}, ${alb}, ${n}, ${sh}, ${r}, vWorld)` : c;
export const TWIG_SNOW = WINTER ? 'if (uLeafMid.r > uLeafMid.g) alb = mix(alb, vec3(1.0, 1.06, 1.16), smoothstep(0.7, 0.9, tx.r));' : '';
// ... on the ground: all that is not paved, and on the shovelled walks and ploughed streets what is left along their edges and in thin patches
const SNOW_GROUND = { head: '', main: /* glsl */`
      { float s = vnoise(p * 0.6 + 5.0) * 0.6 + vnoise(p * 2.3 + 1.0) * 0.4, side = mix(smoothstep(0.46, 0.27, cls), smoothstep(0.97, 0.77, cls), asph);
        col *= mix(vec3(1.0), vec3(0.8, 0.82, 0.88), paved); // (wet)
        col = mix(col, ${WHITE} * mix(vec3(0.82, 0.88, 0.97), vec3(1.0), smoothstep(0.25, 0.6, vnoise(p * 0.3 + 3.0) * 0.7 + vnoise(p * 1.1) * 0.3)), max(1.0 - paved, smoothstep(0.74, 0.8, s + 0.5 * side))); }` };

// ---- fallen leaves, or petals: a map of the painted square, rgb the colour of the leaves that lie there, a how many (0..1)
export const litter = { value: null };
const N = 1024;
export function layLeaves(leaves, A) { // leaves: each kind's leaf colours; A: the trees' pack
  if (!FALL && !SPRING) return;
  const sum = new Float32Array(N * N * 4), px = new Uint8Array(N * N * 4), k = N / GS, mids = leaves.map(l => new THREE.Color(l[1])), out = new THREE.Color();
  for (let i = 0; i < A.x.length; i++) {
    const mid = mids[A.k[i]]; if (mid.r <= mid.g) continue; // evergreen, or in spring one with no flowers to drop
    const x = A.x[i] / 2, z = A.z[i] / 2, R = (Math.max(A.c[i] / 10, 1.5) * (SPRING ? 1.6 : 2) + (SPRING ? 3 : 6)) * k, u = (x - GX0) * k - 0.5, v = (z - GZ0) * k - 0.5, c = turn(mid, x, z);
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
    float blown(vec2 p, float a){ return ${SPRING ? 'a' : 'max(a, min(1.25 * textureLod(uLitter, litterUv(p), 4.0).a, 0.8))'}; }`; // (blown: the wind carries them out over the open lawn between the trees)
// how many lie at p: in drifts, not evenly
const DRIFT = /* glsl */`float drift(vec2 p, float a){ return clamp(a * (0.45 + 0.9 * vnoise(p * 0.42 + 17.0)), 0.0, 1.0); }`;

// ... on the ground (ground.js groundMat): single leaves near you, three to a cell of 18 cm, and further off the colour they come to together. On walks and carriageways only right under the trees: elsewhere they are swept.
export const GROUND_LEAVES = WINTER ? SNOW_GROUND : FALL || SPRING ? { head: /* glsl */`${MAP}
    ${DRIFT}
    float leafAt(vec2 p, int k, float much, float soft){ // 0..1: is p on a leaf; each lies whole inside its cell
      vec2 q = turfRot(p) / 0.18 + float(k) * vec2(0.37, 0.61), i = floor(q), f = fract(q) - 0.5; float r = lhash(i, 11 + k * 5);
      if (r > much) return 0.0;
      float a = lhash(i, 12 + k * 5) * 6.2831; f -= vec2(lhash(i, 13 + k * 5), lhash(i, 14 + k * 5)) * 0.2 - 0.1; f = mat2(cos(a), -sin(a), sin(a), cos(a)) * f;
      ${SPRING ? 'f *= 2.0; ' : ''}float w = 0.23 * (1.0 - f.x * f.x / 0.14); return smoothstep(soft, -soft, abs(f.y) - w) * (0.75 + 0.5 * r / max(much, 0.01)); }`,
  main: /* glsl */`
      { vec4 lt = texture2D(uLitter, litterUv(p)); float much = inside ? drift(p, mix(blown(p, lt.a), 0.6 * pow(lt.a, 4.0), paved)) * (1.0 - 0.5 * asph) : 0.0;
        if (much > 0.01) { float close = 1.0 - smoothstep(16.0, 34.0, cd); vec3 leaf = lt.rgb * 0.95;
          col = mix(col, leaf, much * 0.62 * (1.0 - close));
          if (close > 0.0) { float soft = 0.02 + cd * 0.006;
            for (int k = 0; k < 3; k++) { float one = leafAt(p, k, much, soft); col = mix(col, ${SPRING ? 'mix(leaf, vec3(1.0, 0.9, 0.94), 0.3) * (0.7 + 0.35 * one)' : 'leaf * vec3(0.45 + 0.55 * one, 0.15 + 0.65 * one, 0.6)'}, min(one, 1.0) * close); } } } }` } : { head: '', main: '' };
// ... and on the grass (nature.js grass): in the ring round you some dabs are leaves, lying on the blades where flowers stand in summer; the outer ring's take the colour
export const GRASS_LEAVES = WINTER ? { head: '', map: '', kind: '', lie: '', tint: '', colour: `vBody = vRootC = vTipC = ${WHITE};` } // (under the snow: what few blades are left are a centimetre high, and white)
  : SPRING ? { head: `${MAP}\n${DRIFT}`, map: /* glsl */`vec4 lt = textureLod(uLitter, litterUv(wxz), 0.0); float much = drift(wxz, lt.a), bed = smoothstep(0.5, 0.62, vnoise(wxz * 0.19 + 9.0)), sort = vnoise(wxz * 0.07 + 70.0);`, // in drifts of one sort: daffodils, squills, crocus
    kind: /* glsl */`if (uFlowers > 0.0 && lu > 0.5 && fr < 0.02 + 0.2 * bed && cover > 0.9) { kind = 1.0; baseY = h * 0.75; h = 0.05 + 0.035 * aRand.y; w = 0.05 + 0.02 * aRand.z; } else `,
    lie: '', tint: `if (uFlowers == 0.0) body = mix(body, lt.rgb, much * 0.45);`, colour: /* glsl */`if (kind > 0.5 && kind < 1.5) vBody = vRootC = vTipC = (sort < 0.42 ? vec3(1.0, 0.74, 0.08) : sort < 0.52 ? vec3(0.95, 0.94, 0.88) : sort < 0.62 ? vec3(0.5, 0.36, 0.86) : vec3(0.98, 0.8, 0.16)) * (0.8 + 0.3 * aRand.w);` }
  : FALL ? { head: `${MAP}\n${DRIFT}`, map: /* glsl */`vec4 lt = textureLod(uLitter, litterUv(wxz), 0.0); float much = drift(wxz, blown(wxz, lt.a));`,
  kind: /* glsl */`if (uFlowers > 0.0 && (lu > 0.5 || fr < much * 0.55)) { if (fr < much * 0.55 && cover > 0.9) { kind = 3.0; baseY = h * 0.8; h = 0.07 + 0.04 * aRand.y; w = 0.05 + 0.025 * aRand.z; } } else `,
  lie: `if (kind > 2.5) th = 1.2;`, tint: `if (uFlowers == 0.0) body = mix(body, lt.rgb * 0.95, much * 0.62);`, colour: `if (kind > 2.5) vBody = vRootC = vTipC = lt.rgb * vec3(0.55 + 0.6 * aRand.z, 0.4 + 0.75 * aRand.z, 0.6);` } : { head: '', map: '', kind: '', lie: '', tint: '', colour: '' };
