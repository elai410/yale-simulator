// What the figures of the game are made with (the student, student.js; the ride, scooter.js): one small ShaderMaterial that does the
// project's two-tone sun/shade + shadow + fog, and a builder that merges parts into one SkinnedMesh with rigid skinning (every part
// follows a single pivot bone), so a figure costs one draw call (+1 in the shadow pass).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, SHADOW, FOG } from './kit.js';

export const V3 = THREE.Vector3, Q = THREE.Quaternion, PI = Math.PI;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));
export const lerp = (a, b, t) => a + (b - a) * t;
export const dampAngle = (a, b, rate, dt) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * (1 - Math.exp(-rate * dt));

// ---------------------------------------------------------------- material (shared by the rider and the scooter)
const VS = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
attribute vec3 aCol; attribute float aTex;
varying vec3 vWorld, vN, vCol; varying vec2 vUv; varying float vTex, vLY;
void main(){
  vUv = uv; vCol = aCol; vTex = aTex; vLY = position.y;
  #include <skinbase_vertex>
  vec3 objectNormal = normal;
  #include <skinnormal_vertex>
  vec3 transformed = position;
  #include <skinning_vertex>
  vec4 wp = modelMatrix * vec4(transformed, 1.0);
  vWorld = wp.xyz; vN = normalize(mat3(modelMatrix) * objectNormal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS = () => /* glsl */`${FOG}${SHADOW}
uniform vec3 uLightDir, uShadeColor, uSunTint; uniform float uShade, uShadeScale, uNight; uniform sampler2D uMap;
varying vec3 vWorld, vN, vCol; varying vec2 vUv; varying float vTex, vLY;
// a tartan, woven: across and down carry the same threads (navy ground, a broad blue band, thin white lines), half and half where
// they cross. uv: repeats. Lines narrower than a pixel fade into the cloth's average instead of flickering.
vec3 threads(float x, float w){
  float f = abs(fract(x) - 0.5), band = 1.0 - smoothstep(0.235 - w, 0.235 + w, f), fine = 1.0 - smoothstep(0.03, 0.03 + w * 2.0, abs(f - 0.36));
  float mid = 1.0 - smoothstep(0.028, 0.028 + w * 2.0, f);
  vec3 c = mix(vec3(0.0119, 0.0262, 0.0762), vec3(0.0595, 0.1413, 0.3663), band);
  c = mix(c, vec3(0.0119, 0.0262, 0.0762), mid * 0.75);
  return mix(c, vec3(0.7454, 0.7991, 0.8550), fine * (1.0 - min(w * 5.0, 0.8)));
}
void main(){
  vec2 fw = fwidth(vUv); float ink = 1.0; vec3 under = vec3(0.0);
  if (vTex > 0.5 && vTex < 1.5 && texture2D(uMap, vUv).a < 0.5) discard;   // lettering cut out
  if (vTex > 3.0) { // lettering on a cloth whose colour it knows (packed in aTex): smooth edges near and far
    float a = texture2D(uMap, vUv).a, p = floor(vTex - 3.5); if (a < 0.05) discard;
    ink = clamp((a - 0.5) / clamp(fwidth(a), 0.04, 1.0) + 0.5, 0.0, 1.0);
    under = vec3(floor(p / 16384.0), floor(mod(p, 16384.0) / 128.0), mod(p, 128.0)) / 127.0; under *= under;
  }
  if (distance(vWorld, cameraPosition) < 0.3) discard;        // camera pushed into the body: don't fill the lens
  vec3 col = mix(under, vCol, ink) * (0.9 + 0.1 * smoothstep(0.0, 1.75, vLY));  // soft head-to-toe gradient
  if (vTex > 1.5 && vTex < 3.0) col *= 0.5 * (threads(vUv.x, 0.5 * fw.x) + threads(vUv.y, 0.5 * fw.y));
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  if (uShade > 0.) { // same two-tone split as the world, but the shade keeps the cloth's hue (Yale blue stays blue)
    float lit = smoothstep(-0.02, 0.06, dot(n, uLightDir)) * shadowAt(vWorld + n * 0.12);
    vec3 sunlit = col * uSunTint, shade = mix(col * 0.62, uShadeColor, uShade * uShadeScale);
    const vec3 Y = vec3(0.2126, 0.7152, 0.0722); // dark cloth must not lift toward the sky colour: cap at 60% of lit
    shade *= min(1.0, mix(1.0, 0.6, smoothstep(0.15, 0.45, dot(uSunTint, Y))) * dot(sunlit, Y) / max(dot(shade, Y), 1e-4));
    col = mix(shade, sunlit, lit);
  }
  gl_FragColor = vec4(vTex < -0.5 ? applyFogE(col, vCol * 2.6 * uNight, vWorld) : applyFog(col, vWorld), 1.0); // (aTex -1: a lamp, lit at night)
}`;

let MAT = null;
export function avatarMat() {
  if (MAT) return MAT;
  MAT = new THREE.ShaderMaterial({
    vertexShader: VS, fragmentShader: FS(), side: THREE.DoubleSide,
    uniforms: { ...U, uMap: { value: letterTex() }, uShadeScale: { value: 0.35 } },
  });
  return MAT;
}

// The lettering: white words on one transparent sheet for every figure (alpha-tested in the shader). decal() moves a part's own
// 0..1 uv to a word's place on it; the colour is the part's.
const SHEET = [512, 256], WORD = { Y: [0, 0, 256, 256], YALE: [256, 0, 256, 128], veo: [256, 128, 256, 128] }; // x, y, w, h in its pixels
export function decal(g, word) {
  const [x, y, w, h] = WORD[word], uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + uv.getX(i) * w) / SHEET[0], 1 - (y + (1 - uv.getY(i)) * h) / SHEET[1]);
  return g;
}
function letterTex() {
  const c = document.createElement('canvas'); [c.width, c.height] = SHEET;
  const x = c.getContext('2d');
  x.fillStyle = x.strokeStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineCap = x.lineJoin = 'round';
  // the block letters: outlined too, for a block letter's even weight, or their thin strokes break up ten metres away
  x.font = 'bold 240px Georgia, "Times New Roman", serif'; x.lineWidth = 8; x.fillText('Y', 128, 138); x.strokeText('Y', 128, 138);
  x.font = 'bold 96px Georgia, "Times New Roman", serif'; x.lineWidth = 5;
  x.save(); x.translate(384, 68); x.scale(236 / x.measureText('YALE').width, 1.2); x.fillText('YALE', 0, 0); x.strokeText('YALE', 0, 0); x.restore();
  x.lineWidth = 16; x.beginPath(); x.moveTo(274, 165); x.lineTo(298, 219); x.lineTo(322, 165); // "veo" in round strokes: the scooter's word
  x.moveTo(356, 191); x.lineTo(409, 191); x.arc(382, 192, 27, 0, PI * 0.27, true); x.moveTo(494, 192); x.arc(467, 192, 27, 0, PI * 2); x.stroke();
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
  return t;
}

// ---------------------------------------------------------------- geometry builder (rigid skinning)
const _m4 = new THREE.Matrix4(), _e = new THREE.Euler(), _q = new Q();
export const T = (g, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) =>
  g.applyMatrix4(_m4.compose(new V3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new V3(sx, sy, sz)));
export const seg = (a, b, r1, r2, radial = 8) => { // cylinder from a (radius r1) to b (radius r2)
  const d = new V3().subVectors(b, a), len = d.length();
  const g = new THREE.CylinderGeometry(r2, r1, len, radial, 1);
  return g.applyMatrix4(_m4.compose(new V3().addVectors(a, b).multiplyScalar(0.5), new Q().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, 1, 1)));
};
export const v = (x, y, z) => new V3(x, y, z);

export const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
// A tube through closed outlines (each a list of [x, y, z], all the same length, listed from the bottom up and turning from the front
// (+z) to the left (+x)): cloth, hair. Open ends get a lid if asked. uv(i, j): point i of outline j (default: once round, once up)
export function tube(loops, { bottom = false, top = false, uv = null } = {}) {
  const n = loops[0].length, m = loops.length, P = [], UV = [], I = [];
  loops.forEach((L, j) => { for (let i = 0; i <= n; i++) { P.push(...L[i % n]); UV.push(...(uv ? uv(i, j) : [i / n, j / (m - 1)])); } });
  for (let j = 0; j < m - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, c = a + n + 1; I.push(a, a + 1, c, a + 1, c + 1, c); }
  for (const [on, j, up] of [[bottom, 0, 0], [top, m - 1, 1]]) if (on) {
    const o = P.length / 3, L = loops[j]; P.push(...[0, 1, 2].map(k => L.reduce((s, p) => s + p[k], 0) / n)); UV.push(0, 0);
    for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(o, up ? a : a + 1, up ? a + 1 : a); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  return g;
}
export const oval = (n, y, rx, rz = rx, cz = 0, cx = 0, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 2 * PI; return [cx + Math.sin(a) * rx, y, cz + Math.cos(a) * rz]; });

export class Rig {
  constructor(flat = false) { this.parts = []; this.bones = []; this.at = []; this.flat = flat; } // flat: faceted low-poly normals
  bone(name, parent, x, y, z) { // bind pose has identity rotations, so local = world - parent world
    const b = new THREE.Bone(); b.name = name;
    const p = parent ? this.at[this.bones.indexOf(parent)] : v(0, 0, 0);
    b.position.set(x - p.x, y - p.y, z - p.z); b.userData.rest = b.position.clone();
    parent?.add(b); this.bones.push(b); this.at.push(v(x, y, z));
    return b;
  }
  // bone: one pivot, or a function (x, y, z) -> up to four [bone, weight] for cloth and hair that bend between pivots.
  // tex: 0 plain, 1 lettering cut out (decal), a colour: lettering on cloth of that colour, 2 tartan (uv in repeats). tint: (x, y, z of a facet's middle, its number) -> a factor on the colour
  add(g, bone, col, tex = 0, tint = null) {
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k);
    if (this.flat) { if (g.index) g = g.toNonIndexed(); g.computeVertexNormals(); }
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    if (typeof tex === 'string') { const u = new THREE.Color(tex), q = x => Math.round(Math.sqrt(x) * 127); tex = 4 + q(u.r) * 16384 + q(u.g) * 128 + q(u.b); }
    const at = g.attributes.position, n = at.count, c = new THREE.Color(col), bi = typeof bone === 'function' ? -1 : this.bones.indexOf(bone);
    const C = new Float32Array(n * 3), S = new Float32Array(n * 4), W = new Float32Array(n * 4), X = new Float32Array(n).fill(tex);
    for (let i = 0, k = 1; i < n; i++) {
      if (tint && i % 3 === 0) { const m = (a, j) => (a[j](i) + a[j](i + 1) + a[j](i + 2)) / 3; k = tint(m(at, 'getX'), m(at, 'getY'), m(at, 'getZ'), i / 3); }
      C[i * 3] = c.r * k; C[i * 3 + 1] = c.g * k; C[i * 3 + 2] = c.b * k;
      if (bi >= 0) { S[i * 4] = bi; W[i * 4] = 1; continue; }
      const w = bone(at.getX(i), at.getY(i), at.getZ(i)); let sum = 0, m = w.length;
      if (m > 4) { w.sort((a, b) => b[1] - a[1]); m = 4; }
      for (let j = 0; j < m; j++) sum += w[j][1];
      for (let j = 0; j < m; j++) { S[i * 4 + j] = this.bones.indexOf(w[j][0]); W[i * 4 + j] = w[j][1] / sum; }
    }
    g.setAttribute('aCol', new THREE.BufferAttribute(C, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(S, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); g.setAttribute('aTex', new THREE.BufferAttribute(X, 1));
    this.parts.push(g);
  }
  geometry() { // the parts merged into one (and let go)
    const g = this.parts.length === 1 ? this.parts[0] : mergeGeometries(this.parts);
    if (this.parts.length > 1) for (const p of this.parts) p.dispose();
    this.parts = [g];
    return g;
  }
  build() {
    const mesh = new THREE.SkinnedMesh(this.geometry(), avatarMat());
    mesh.add(this.bones[0]); mesh.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton(this.bones));
    mesh.frustumCulled = false;
    return mesh;
  }
}
