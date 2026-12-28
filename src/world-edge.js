// The country round the city: what you see past the mapped square from a tower, over the roofs, or down the end of a street.
// All of it is where it really is (tools/pack_outer.py, from Connecticut's 2023 survey and OpenStreetMap): West Rock and East Rock
// on the 16 m height grid, the harbour and the rivers, streets, woods and marsh painted on the land, 19,000 buildings at their
// measured heights, and a tree wherever the laser scan saw one.
// Nobody gets close to it, so it is made to cost little: buildings and trees are instances of two small shapes in two shared
// buffers, drawn by the square kilometre (whatever is behind you is skipped), far ones four squares at a time, with one bigger crown for
// every four trees. Water is one mesh; bridges, tanks, chimneys and the monument on East Rock are another.
import * as THREE from 'three';
import { U, FOG, SHADOW, CAMFADE, TOON } from './kit.js';
import { FOLIAGE_GLSL } from './trees.js';
import { NOISE } from './nature.js';
import FOLIAGE, { crownSnow, FALL, FAR_MIXES, SNOW, snow, SPRING, WINTER } from './season.js';
import { isMobile } from './touch.js';

const SMALL = isMobile(), CELL = 1024, NEAR_TREES = 420, ALL_TREES = 1250; // metres to a square: finer crowns within the first, one crown per four trees past the second
const [TURF_DARK, TURF, TURF_LIGHT] = FOLIAGE.grass.lush;
const PAINT = { land: TURF, lot: '#b3ad9f', park: TURF_LIGHT, marsh: '#9c9f68', sand: '#d8caa8', rock: '#8a6a56', bed: '#7d97a3', street: '#8f9092', avenue: '#868890', road: '#85868c', verge: '#c9c3b2', rail: '#6d6661', wood: FALL ? '#a9562a' : WINTER ? '#a8a2a4' : SPRING ? '#7fae4c' : '#37603d', ...(WINTER ? { lot: '#d3d8e0', marsh: '#cfd3d6', sand: '#e2e5ea', street: '#aeb2ba', avenue: '#9fa3ab', road: '#93979f', verge: '#e3e8f0' } : {}) };
const WALLS = ['#efe6d6', '#e8dcc6', '#dfe2dc', '#f1e6d2', '#d9cbb3', '#cfd6d2', '#b9c3c1', '#c9b89a', '#a9b0a0', '#d8c7c0', '#b7a68e', '#a5654d', '#9a5a46', // houses (yale-styles.js), the last two brick
  '#a9674e', '#8e5847', '#c3a98a', '#d2c6b0', '#c7bba8', '#cfc7b8', '#b9b0a1']; // blocks, schools and works
const ROOFS = ['#6f6a66', '#7a6a60', '#5f646a', '#807870', '#6a5d58', '#a19b90', '#8f8b84', '#b7b2a7']; // five shingles, three flat
const h2 = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const lin = hex => { const c = new THREE.Color(hex); return new THREE.Vector3(c.r, c.g, c.b); };

const HEAD = /* glsl */`${FOG}${SHADOW}
  uniform vec3 uLightDir, uShadeColor, uSunTint; uniform float uShade;
  ${TOON}`;

// ---------------------------------------------------------------- the paint: streets, woods, parks, lots, seen from far off
function paint({ meta: m, A }, rings) {
  const N = SMALL ? 1024 : 2048, k = N / m.size, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const c = cv.getContext('2d', { alpha: false }); c.fillStyle = PAINT.land; c.fillRect(0, 0, N, N);
  c.setTransform(k, 0, 0, k, -m.x0 * k, -m.z0 * k); c.lineCap = c.lineJoin = 'round';
  const add = p => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); };
  const fill = (cls, col) => { c.fillStyle = col; c.beginPath(); for (const r of rings) if (r.cls === cls) { add(r.p); c.closePath(); } c.fill('evenodd'); };
  fill(1, PAINT.park); fill(0, PAINT.lot); fill(2, PAINT.marsh); fill(3, PAINT.sand); fill(4, PAINT.rock);
  { // the shade under the trees
    const t = document.createElement('canvas'); t.width = t.height = m.n; const g = t.getContext('2d'), im = g.createImageData(m.n, m.n), q = lin(PAINT.wood), rgb = new THREE.Color(PAINT.wood).getRGB({}, THREE.SRGBColorSpace);
    for (let i = 0; i < A.tree.length; i++) { const v = A.tree[i]; if (!v) continue; im.data[i * 4] = rgb.r * 255; im.data[i * 4 + 1] = rgb.g * 255; im.data[i * 4 + 2] = rgb.b * 255; im.data[i * 4 + 3] = [90, 150, 215][(v - 1) % 3]; }
    g.putImageData(im, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(t, m.x0, m.z0, m.size, m.size);
  }
  const lines = [[], [], [], []]; for (let i = 0, o = 0; i < A.lineN.length; i++) { const n = A.lineN[i]; lines[A.lineC[i]].push(A.line.subarray(o, o + n * 2)); o += n * 2; }
  const stroke = (cls, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const p of lines[cls]) add(p); c.stroke(); };
  stroke(0, PAINT.street, 8); stroke(3, PAINT.rail, 4); stroke(1, PAINT.avenue, 12); stroke(2, PAINT.verge, 21); stroke(2, PAINT.road, 15);
  fill(5, PAINT.bed);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8;
  t.onUpdate = () => { cv.width = cv.height = 1; t.onUpdate = null; }; // the GPU has it: 16 MB back
  return t;
}

// ---------------------------------------------------------------- materials
const landMat = (tex, m) => new THREE.ShaderMaterial({
  uniforms: { ...U, uOuter: { value: tex }, uOut: { value: new THREE.Vector3(m.x0, m.z0, m.size) }, uRock: { value: lin('#8d5f49') }, uRockB: { value: lin('#6f5a52') } },
  vertexShader: /* glsl */`varying vec3 vWorld, vN; void main(){ vWorld = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`${HEAD}${NOISE}
    uniform sampler2D uOuter; uniform vec3 uOut, uRock, uRockB; varying vec3 vWorld, vN;
    void main(){
      vec2 p = vWorld.xz; vec3 n = normalize(vN), col = texture2D(uOuter, (p - uOut.xy) / uOut.z).rgb;
      float a = vnoise(p / 120.0), b = vnoise(p / 45.0 + 7.0);
      col *= mix(vec3(1.04, 1.0, 0.9), vec3(0.94, 1.0, 1.04), a * 0.7 + b * 0.3) * (0.94 + 0.13 * b); // the campus ground's own drift (ground.js)
      float steep = smoothstep(0.84, 0.7, n.y); // the traprock faces of East Rock and West Rock
      if (steep > 0.0) { float s = vnoise(vec2(dot(p, vec2(0.13, 0.11)), vWorld.y * 0.05)), t = vnoise(vec2(dot(p, vec2(0.03, -0.04)), vWorld.y * 0.21 + 9.0)); col = mix(col, mix(uRockB, uRock, 0.25 + 0.75 * s) * (0.84 + 0.3 * t), steep); }
      gl_FragColor = vec4(applyFog(toonShade(col, n, dot(n, uLightDir), cloudShadow(vWorld), uShade), vWorld), 1.0);
    }`,
});

// a building: four walls and a roof (gabled, hipped or flat) from one shape; windows by the shader, as in the city
const boxMat = () => new THREE.ShaderMaterial({
  uniforms: { ...U, uWalls: { value: WALLS.map(lin) }, uRoofs: { value: ROOFS.map(lin) } },
  vertexShader: /* glsl */`
    attribute vec3 iP; attribute vec4 iA, iB; attribute float aF; uniform vec3 uWalls[${WALLS.length}], uRoofs[${ROOFS.length}];
    varying vec3 vWorld, vN, vCol; varying vec4 vW; varying float vSeed;
    void main(){ // iA: width, depth, eaves (half metres), roof rise (dm); iB: angle, wall colour, roof colour, 1 hipped + 2 windowless + 4 ribbon windows
      float w = iA.x * 0.25, d = iA.y * 0.25, h = iA.z * 0.5, r = iA.w * 0.1, a = iB.x * 0.02454369, c = cos(a), s = sin(a), hip = mod(iB.w, 2.0), end = step(5.5, aF), side = mod(aF, 2.0) < 0.5 ? 1.0 : -1.0;
      float o = step(3.5, aF) * step(0.05, r) * mix(1.0, hip, end) * 0.35, inset = hip * min(d, w) * 0.85;
      vec3 p = vec3(position.x * (position.y > 1.5 ? w - inset + o * (1.0 - hip) : w + o), position.y < 0.5 ? -4.0 : position.y < 1.5 ? h - o * r / d : h + r, position.z * (d + o));
      vec3 n = aF < 1.5 ? vec3(0.0, 0.0, side) : aF < 3.5 ? vec3(side, 0.0, 0.0) : aF < 5.5 ? vec3(0.0, d, side * r) : hip > 0.5 ? vec3(side * r, inset, 0.0) : vec3(side, 0.0, 0.0);
      bool wall = aF < 3.5 || (end > 0.5 && hip < 0.5);
      vN = normalize(vec3(n.x * c - n.z * s, n.y, n.x * s + n.z * c)); vWorld = iP + vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);
      vSeed = fract(iP.x * 0.137 + iP.z * 0.071); vCol = (wall ? uWalls[int(iB.y + 0.5)] : uRoofs[int(iB.z + 0.5)]) * (0.93 + 0.14 * vSeed);
      vW = vec4(aF < 1.5 ? p.x : p.z, p.y, wall ? 1.0 + floor(iB.w * 0.5 + 0.01) : 0.0, aF < 3.5 ? h : h + r * 0.55);
      gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
    }`,
  fragmentShader: /* glsl */`${HEAD}
    uniform float uNight; uniform vec3 uSkyMid; varying vec3 vWorld, vN, vCol; varying vec4 vW; varying float vSeed;
    float h21(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }${SNOW}
    void main(){
      vec3 n = normalize(vN), col = vCol, em = vec3(0.0); vec2 q = vW.xy, f = max(fwidth(q), 1e-4);
      if (vW.z > 0.5) {
        bool ribbon = vW.z > 2.5; float sp = ribbon ? 3.4 : 2.5 + 0.7 * vSeed, fh = ribbon ? 3.8 : 2.95; vec2 g = ribbon ? vec2(3.0, 1.7) : vec2(1.0, 1.5), id = floor(q / vec2(sp, fh)), e = vec2((fract(q.x / sp) - 0.5) * sp, fract(q.y / fh) * fh - 1.62);
        vec2 i = smoothstep(-f, f, g * 0.5 - abs(e)); float detail = 1.0 - smoothstep(0.4, 1.4, max(f.x, f.y));
        float glass = mix(g.x * g.y / (sp * fh) * 0.8, i.x * i.y, detail) * step(0.4, q.y) * step(id.y * fh + 2.6, vW.w) * step(vW.z, 3.5) * (vW.z > 1.5 && !ribbon ? 0.0 : 1.0);
        col *= mix(0.84, 1.0, smoothstep(0.0, 3.0, q.y)); col = mix(col, mix(vec3(0.075, 0.09, 0.115), uSkyMid, 0.28), glass);
        if (uNight > 0.0) { float r = h21(id + floor(vSeed * 911.0) + n.xz * 7.0), on = step(r, uNight * 0.42); em = mix(vec3(1.0, 0.6, 0.25), vec3(1.0, 0.85, 0.58), fract(r * 91.7)) * glass * mix(0.4 * uNight, on, detail) * 0.8 * smoothstep(0.0, 0.3, uNight); }
      }
      gl_FragColor = vec4(applyFogE(toonShade(${snow('col', 'n')}, n, dot(n, uLightDir), cloudShadow(vWorld), uShade), em, vWorld), 1.0);
    }`,
});

// a crown: the far canopy's paint (forest.js blobMaterial), on a dome open underneath
const LEAVES = (FALL ? ['oak', 'plane', 'elm', 'maple', 'elm', 'linden'] : SPRING ? ['oak', 'small', 'elm', 'maple', 'dogwood', 'linden'] : ['oak', 'redOak', 'elm', 'maple', 'plane', 'linden']).map(k => FOLIAGE.trees[k].leaf[1]);
const treeMat = (defines = {}) => new THREE.ShaderMaterial({ defines,
  uniforms: { ...U, uLeaves: { value: LEAVES.map(lin) } },
  vertexShader: /* glsl */`
    attribute vec3 iP; attribute vec4 iA; uniform vec3 uLeaves[${LEAVES.length}]; varying vec3 vWorld, vN, vOrigin, vAlb, vLocal;
    void main(){ // iA: crown radius, height (1/4 m), turn, leaf colour
      float r = iA.x * 0.25, h = iA.y * 0.25, a = iA.z * 0.0246, c = cos(a), s = sin(a), lump = fract(sin(dot(position, vec3(12.9898, 78.233, 37.719)) + iP.x * 0.37 + iP.z * 0.11) * 43758.5453);
      vec3 q = position * (0.86 + 0.26 * lump); q = vec3(q.x * c - q.z * s, q.y, q.x * s + q.z * c); float v = h * 0.42; vec3 nn = vec3(position.x * c - position.z * s, position.y, position.x * s + position.z * c);
      vLocal = position; vN = normalize(vec3(nn.x / r, nn.y / v, nn.z / r)); vOrigin = iP; vWorld = iP + vec3(q.x * r, h - v + q.y * v, q.z * r); vAlb = uLeaves[int(iA.w + 0.5)];
      gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
    }`,
  fragmentShader: /* glsl */`${FOG}${SHADOW}${CAMFADE}
    uniform vec3 uLightDir, uShadeColor, uSunTint;
    ${TOON}${FOLIAGE_GLSL}
    varying vec3 vWorld, vN, vOrigin, vAlb, vLocal;
    void main(){
      vec3 q = vLocal * 3.3 + vOrigin.xzx * 0.13; float nz = sin(q.x + sin(q.y * 1.3)) * sin(q.y + sin(q.z * 1.7)) * sin(q.z + sin(q.x * 1.1)); // soft clumps
      #ifdef LEAFY
      { vec3 d = vLocal * 9.0 + vOrigin.xzx; float lf = sin(d.x + sin(d.y * 1.3)) * sin(d.y * 1.2 + 1.7) * sin(d.z * 1.1 + sin(d.x)); // the outline breaks into leaf clumps
        if (abs(dot(normalize(vN), normalize(vWorld - cameraPosition))) < 0.34 + 0.3 * lf) discard; }
      #endif
      vec3 n = normalize(vN + vec3(0.0, 0.2 + 0.45 * nz, 0.0));
      vec3 col = foliageLight(treeTint(vAlb, vOrigin.xz) * (0.9 + 0.14 * nz), ${FAR_MIXES}, n, cloudShadow(vWorld), smoothstep(-0.9, 0.3, vLocal.y) * (0.72 + 0.28 * nz), normalize(vWorld - cameraPosition));
      col = ${crownSnow('col', 'vAlb', 'n', 'cloudShadow(vWorld)', '0.6')};
      gl_FragColor = vec4(applyFog(col, vWorld), 1.0);
    }`,
});

// open water, calm and flat: the sky in it, more of it the flatter you look, broken into long streaks by the wind
const waterMat = () => new THREE.ShaderMaterial({
  side: THREE.DoubleSide, uniforms: { ...U, uDeepW: { value: lin('#3f6b78') } },
  vertexShader: /* glsl */`varying vec3 vWorld; void main(){ vWorld = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`${HEAD}${NOISE}
    uniform vec3 uDeepW; uniform vec2 uWind; uniform float uTime; varying vec3 vWorld;
    void main(){
      vec3 v = normalize(vWorld - cameraPosition); vec2 wd = normalize(uWind), p = vec2(dot(vWorld.xz, wd), dot(vWorld.xz, vec2(-wd.y, wd.x)));
      float s = vnoise(vec2(p.x * 0.004 - uTime * 0.004, p.y * 0.021)) * 0.6 + vnoise(vec2(p.x * 0.013 + 5.0, p.y * 0.07 - uTime * 0.01)) * 0.4, k = 1.0 - max(-v.y, 0.0); k *= k * k * k;
      vec3 r = vec3(v.x, max(-v.y, 0.02), v.z), sky = airColor(r, clamp(r.y + 0.1, 0.0, 1.0)), deep = toonShade(uDeepW, vec3(0.0, 1.0, 0.0), uLightDir.y, cloudShadow(vWorld), uShade);
      vec3 c = mix(deep, sky, clamp(0.12 + 0.8 * k - 0.16 * smoothstep(0.45, 0.62, s), 0.0, 1.0));
      float g = max(dot(normalize(r + vec3(0.0, 0.05, 0.0)), uLightDir), 0.0); c += uSunTint * pow(g, 90.0) * smoothstep(0.5, 0.7, s) * 0.7; // a glitter path under a low sun
      gl_FragColor = vec4(applyFog(c, vWorld), 1.0);
    }`,
});
const worksMat = () => new THREE.ShaderMaterial({
  side: THREE.DoubleSide, uniforms: { ...U },
  vertexShader: /* glsl */`attribute vec3 aCol; varying vec3 vWorld, vN, vCol; void main(){ vWorld = position; vN = normal; vCol = aCol; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`${HEAD} varying vec3 vWorld, vN, vCol; void main(){ vec3 n = normalize(vN); gl_FragColor = vec4(applyFog(toonShade(vCol, n, dot(n, uLightDir), cloudShadow(vWorld), uShade), vWorld), 1.0); }`,
});

// ---------------------------------------------------------------- shapes
function boxShape() { // y: 0 foot, 1 eaves, 2 ridge; faces 0 1 the long walls, 2 3 the ends, 4 5 the slopes, 6 7 the gables
  const P = [], F = [], I = [], face = (f, ...v) => { const o = P.length / 3; for (const p of v) { P.push(...p); F.push(f); } I.push(o, o + 1, o + 2); if (v.length > 3) I.push(o, o + 2, o + 3); };
  face(0, [-1, 0, 1], [1, 0, 1], [1, 1, 1], [-1, 1, 1]); face(1, [1, 0, -1], [-1, 0, -1], [-1, 1, -1], [1, 1, -1]); face(2, [1, 0, 1], [1, 0, -1], [1, 1, -1], [1, 1, 1]); face(3, [-1, 0, -1], [-1, 0, 1], [-1, 1, 1], [-1, 1, -1]);
  face(4, [-1, 1, 1], [1, 1, 1], [1, 2, 0], [-1, 2, 0]); face(5, [1, 1, -1], [-1, 1, -1], [-1, 2, 0], [1, 2, 0]); face(6, [1, 1, 1], [1, 1, -1], [1, 2, 0]); face(7, [-1, 1, -1], [-1, 1, 1], [-1, 2, 0]);
  return { P: new Float32Array(P), F: new Float32Array(F), I: new Uint16Array(I) };
}
function domeShape(rows, seg) { // rows: [y, radius] from the skirt up; then the top
  const P = [], I = [];
  rows.forEach(([y, r], j) => { for (let i = 0; i < seg; i++) { const a = (i + (j % 2) * 0.5) / seg * Math.PI * 2; P.push(Math.cos(a) * r, y, Math.sin(a) * r); } }); P.push(0, 1, 0);
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg, c = a + seg, d = b + seg; if (j % 2) I.push(a, d, b, a, c, d); else I.push(a, c, b, b, c, d); }
  const o = (rows.length - 1) * seg; for (let i = 0; i < seg; i++) I.push(o + i, rows.length * seg, o + (i + 1) % seg);
  return { P: new Float32Array(P), I: new Uint16Array(I) };
}

export const shaders = () => [landMat(null, { x0: 0, z0: 0, size: 1 }), boxMat(), worksMat(), waterMat(), treeMat(), treeMat({ LEAFY: 1 })]; // (built ahead by warm-up.js)

// scene, pack: outer.tpk, land: terrain.js. Returns { ground: the material of the land out here, update(camera) }
export function worldEdge(scene, pack, land, layers = {}) {
  const { meta: m, A } = pack, { heightAt } = land, group = new THREE.Group(); group.name = 'world edge'; group.matrixAutoUpdate = false; scene.add(group);
  const rings = []; for (let i = 0, o = 0, y = 0; i < A.ringN.length; i++) { const n = A.ringN[i], cls = A.ringC[i] & 7, r = { cls, hole: A.ringC[i] > 7, p: A.ring.subarray(o, o + n * 2) }; o += n * 2; if (cls === 5) { r.y = A.ringY.subarray(y, y + n); y += n; } rings.push(r); }
  const mesh = (g, mat, order = 2.5) => { const k = new THREE.Mesh(g, mat); k.renderOrder = order; k.matrixAutoUpdate = false; group.add(k); return k; }; // after the city, before the ground: what is hidden is never shaded

  { // water, each point at its own river's level; the sea runs on past the map's south edge
    const P = [], I = [], south = m.z0 + m.size - 2;
    for (let i = 0; i < rings.length; i++) {
      if (rings[i].cls !== 5 || rings[i].hole) continue;
      const set = [rings[i]]; while (rings[i + 1]?.hole && rings[i + 1].cls === 5) set.push(rings[++i]);
      const V = set.map(r => Array.from({ length: r.y.length }, (_, q) => new THREE.Vector2(r.p[q * 2], r.p[q * 2 + 1]))), o = P.length / 3;
      for (const f of THREE.ShapeUtils.triangulateShape(V[0], V.slice(1))) I.push(o + f[0], o + f[1], o + f[2]);
      set.forEach((r, s) => V[s].forEach((v, q) => P.push(v.x, r.y[q] / 10 + 0.2, v.y > south ? v.y + 1800 : v.y)));
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); layers.farWater = [mesh(g, waterMat(), 3.5)]; layers.farWater[0].frustumCulled = false;
  }

  // ---- buildings and trees: two shared instance buffers, cut into squares
  const nc = Math.round(m.size / CELL), cellOf = (x, z) => Math.min(nc - 1, Math.max(0, Math.floor((z - m.z0) / CELL))) * nc + Math.min(nc - 1, Math.max(0, Math.floor((x - m.x0) / CELL)));
  const cells = Array.from({ length: nc * nc }, (_, i) => ({ x: m.x0 + (i % nc) * CELL, z: m.z0 + Math.floor(i / nc) * CELL, box: [], tree: [], few: [], lo: 1e9, hi: -1e9 }));
  for (let i = 0; i < A.boxX.length; i++) cells[cellOf(A.boxX[i] / 2, A.boxZ[i] / 2)].box.push(i);
  const T = A.tree, n = m.n, at = (i, j) => { const v = T[j * n + i]; return v ? v - 1 : -1; };
  for (let j = 0; j < n; j += 2) for (let i = 0; i < n; i += 2) {
    let c = null, sx = 0, sz = 0, sr = 0, sh = 0, k = 0;
    for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) {
      const v = at(i + a, j + b); if (v < 0) continue;
      const cover = v % 3, hq = Math.floor(v / 3) % 4, dx = Math.floor(v / 12) % 4, dz = Math.floor(v / 48), s = h2(i + a, j + b);
      const x = m.x0 + (i + a + (dx + 0.5 + (s - 0.5) * 0.8) / 4) * m.d, z = m.z0 + (j + b + (dz + 0.5 + (h2(j + b, i + a) - 0.5) * 0.8) / 4) * m.d, r = [5, 7, 9.5][cover] * (0.85 + 0.3 * s), h = 7 + hq * 5 + 4 * h2(i - a, j - b);
      c ??= cells[cellOf(x, z)]; c.tree.push([x, z, r, h, s]); sx += x; sz += z; sr += r * r; sh += h; k++;
    }
    if (k) c.few.push([sx / k, sz / k, Math.sqrt(sr) * 1.12, sh / k + 0.5, h2(i, j)]);
  }
  const nB = A.boxX.length, nT = cells.reduce((s, c) => s + c.tree.length + c.few.length, 0), bp = new Float32Array(nB * 3), ba = new Uint8Array(nB * 8), tp = new Float32Array(nT * 3), ta = new Uint8Array(nT * 4);
  const blocks = []; for (let j = 0; j < nc; j += 2) for (let i = 0; i < nc; i += 2) blocks.push({ x: m.x0 + i * CELL, z: m.z0 + j * CELL, size: CELL * 2, lo: 1e9, hi: -1e9, cells: [0, 1, nc, nc + 1].map(k => cells[j * nc + i + k]) });
  let b = 0, t = 0; const u8 = v => Math.max(0, Math.min(255, Math.round(v))), order = blocks.flatMap(q => q.cells);
  for (const c of order) {
    c.b0 = b; c.size = CELL;
    for (const i of c.box) {
      const x = A.boxX[i] / 2, z = A.boxZ[i] / 2, W = A.boxW[i], D = A.boxD[i], K = A.boxK[i] & 3, flat = A.boxK[i] > 3, y = heightAt(x, z), s = h2(i, 7), s2 = h2(i, 11);
      bp.set([x, y, z], b * 3); const span = D * 0.5, rise = flat ? 0 : Math.min(4.2, Math.max(1, span * (W * D < 340 ? 0.3 : 0.36)));
      ba.set([W, D, A.boxH[i], u8(rise * 10), A.boxA[i], K ? 13 + Math.floor(s * 7) : s < 0.86 ? Math.floor(s / 0.86 * 11) : 11 + Math.floor(s2 * 2), flat ? 5 + Math.floor(s2 * 3) : Math.floor(s2 * 5), (!flat && s2 < 0.35 ? 1 : 0) + (K === 2 || W * D < 200 ? 2 : K === 3 ? 4 : 0)], b * 8);
      c.lo = Math.min(c.lo, y); c.hi = Math.max(c.hi, y + A.boxH[i] / 2 + rise); b++;
    }
  }
  const crowns = (c, list) => { for (const [x, z, r, h, s] of list) { const y = heightAt(x, z) - 0.5; tp.set([x, y, z], t * 3); ta.set([u8(r * 4), u8(h * 4), s * 255, Math.floor(s * 997) % LEAVES.length], t * 4); c.lo = Math.min(c.lo, y); c.hi = Math.max(c.hi, y + h); t++; } };
  for (const c of order) { c.t0 = t; crowns(c, c.tree); } for (const c of order) { c.f0 = t; crowns(c, c.few); }
  for (const q of blocks) for (const c of q.cells) { q.lo = Math.min(q.lo, c.lo); q.hi = Math.max(q.hi, c.hi); }
  const inst = (arr, k) => new THREE.InstancedInterleavedBuffer(arr, k), bP = inst(bp, 3), bA = inst(ba, 8), tP = inst(tp, 3), tA = inst(ta, 4);
  const shape = ({ P, F, I }) => { const o = { position: new THREE.BufferAttribute(P, 3), index: new THREE.BufferAttribute(I, 1) }; if (F) o.aF = new THREE.BufferAttribute(F, 1); return o; };
  const BOX = shape(boxShape()), DOME = shape(domeShape([[-0.72, 0.62], [0.1, 0.98]], 5)), CROWN = shape(domeShape([[-0.85, 0.5], [-0.35, 0.92], [0.25, 0.97], [0.75, 0.62]], 8));
  const part = (S, from, count, attrs, c) => { // a run of the shared buffers, as a geometry of its own
    const g = new THREE.InstancedBufferGeometry(); g.setIndex(S.index); g.setAttribute('position', S.position); if (S.aF) g.setAttribute('aF', S.aF);
    for (const [name, buf, size, off] of attrs) g.setAttribute(name, new THREE.InterleavedBufferAttribute(buf, size, from * buf.stride + off, false));
    g.instanceCount = count; g.boundingSphere = new THREE.Box3(new THREE.Vector3(c.x - 12, c.lo - 5, c.z - 12), new THREE.Vector3(c.x + c.size + 12, c.hi + 5, c.z + c.size + 12)).getBoundingSphere(new THREE.Sphere()); return g;
  };
  const boxM = boxMat(), farM = treeMat(), nearM = treeMat({ LEAFY: 1 }); layers.farHouses = []; layers.farTrees = [];
  const B = [['iP', bP, 3, 0], ['iA', bA, 4, 0], ['iB', bA, 4, 4]], TR = [['iP', tP, 3, 0], ['iA', tA, 4, 0]];
  const trees = (S, from, n, c, mat) => { const k = mesh(part(S, from, n, TR, c), mat); layers.farTrees.push(k); return k; }, count = (q, k) => q.cells.reduce((s, c) => s + c[k].length, 0);
  for (const q of blocks) {
    const nb = count(q, 'box'), nf = count(q, 'few'); if (nb) layers.farHouses.push(mesh(part(BOX, q.cells[0].b0, nb, B, q), boxM));
    if (!nf) continue; q.far = trees(DOME, q.cells[0].f0, nf, q, farM);
    for (const c of q.cells) if (c.tree.length) c.lod = [trees(CROWN, c.t0, c.tree.length, c, nearM), trees(DOME, c.t0, c.tree.length, c, farM), trees(DOME, c.f0, c.few.length, c, farM)];
  }

  // ---- bridges at their scanned heights, the harbour's tanks, chimneys, and the Soldiers' and Sailors' Monument on East Rock
  {
    const P = [], N = [], C = [], tri = (a, b, c, col) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; for (const p of [a, b, c]) { P.push(...p); N.push(x, y, z); C.push(col.x, col.y, col.z); } };
    const quad = (a, b, c, d, col) => { tri(a, b, c, col); tri(a, c, d, col); };
    const drum = (x, z, r0, r1, y0, y1, col, k = 12, cap = true) => { for (let i = 0; i < k; i++) { const a = i / k * 6.2832, e = (i + 1) / k * 6.2832, p = (q, r, y) => [x + Math.cos(q) * r, y, z + Math.sin(q) * r]; quad(p(a, r0, y0), p(a, r1, y1), p(e, r1, y1), p(e, r0, y0), col); if (cap) tri(p(a, r1, y1), [x, y1, z], p(e, r1, y1), col); } };
    const road = lin('#8a8b8f'), conc = lin('#c4bdae'), white = lin('#e9e4d8'), stone = lin('#cfc4b0'), brick = lin('#9d6a54');
    for (let i = 0, o = 0; i < A.deckN.length; i++) {
      const n = A.deckN[i], w = A.deckW[i] / 2, p = Array.from({ length: n }, (_, q) => [A.deck[(o + q) * 3], A.deck[(o + q) * 3 + 2] / 10, A.deck[(o + q) * 3 + 1]]); o += n;
      const side = p.map((_, q) => { const a = p[Math.max(0, q - 1)], e = p[Math.min(n - 1, q + 1)], l = Math.hypot(e[0] - a[0], e[2] - a[2]) || 1; return [-(e[2] - a[2]) / l * w, (e[0] - a[0]) / l * w]; }), at = (q, s, y = 0) => [p[q][0] + side[q][0] * s, p[q][1] + y, p[q][2] + side[q][1] * s];
      for (let q = 0; q + 1 < n; q++) { quad(at(q, -1), at(q, 1), at(q + 1, 1), at(q + 1, -1), road); for (const s of [-1, 1]) quad(at(q, s, 0.9), at(q + 1, s, 0.9), at(q + 1, s, -1.6), at(q, s, -1.6), conc); quad(at(q, -1, -1.6), at(q + 1, -1, -1.6), at(q + 1, 1, -1.6), at(q, 1, -1.6), conc); }
      for (let q = 1; q + 1 < n; q++) { const g = heightAt(p[q][0], p[q][2]); if (p[q][1] - g > 4) for (const s of [-0.6, 0.6]) { const c = at(q, s); drum(c[0], c[2], 1.1, 1.1, g - 2, p[q][1] - 1.6, conc, 6, false); } }
    }
    for (let i = 0; i < A.tank.length; i += 4) { const x = A.tank[i], z = A.tank[i + 1], y = heightAt(x, z), h = A.tank[i + 3] / 10; drum(x, z, A.tank[i + 2] / 10, A.tank[i + 2] / 10, y - 2, y + h, white, 14, false); drum(x, z, A.tank[i + 2] / 10, 0.2, y + h, y + h + A.tank[i + 2] / 60, white, 14, false); }
    for (let i = 0; i < (A.stack?.length ?? 0); i += 3) { const x = A.stack[i], z = A.stack[i + 1], h = A.stack[i + 2] / 10, y = heightAt(x, z); drum(x, z, 1.6 + h * 0.022, 1.2 + h * 0.012, y - 1, y + h, h > 60 ? conc : brick, 10); }
    { const x = 1902.8, z = -1861.1, y = heightAt(x, z) - 1; drum(x, z, 8, 7.4, y, y + 3.2, stone, 4); drum(x, z, 4.6, 4.2, y + 3.2, y + 9.5, stone, 8); drum(x, z, 5, 5, y + 9.5, y + 10.3, stone, 8); drum(x, z, 1.75, 1.35, y + 10.3, y + 30.5, stone, 10); drum(x, z, 1.9, 2.1, y + 30.5, y + 31.6, stone, 8); drum(x, z, 0.75, 0.3, y + 31.6, y + 35.2, lin('#6f7f74'), 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(C, 3)); layers.farWorks = [mesh(g, worksMat())]; layers.farWorks[0].frustumCulled = false;
  }

  for (const c of cells) c.box = c.tree = c.few = null; // (it is all in the buffers now)
  const away = (c, { x, y, z }) => Math.hypot(Math.max(c.x - x, 0, x - c.x - c.size), Math.max(y - c.hi, 0), Math.max(c.z - z, 0, z - c.z - c.size));
  const update = ({ position: p }) => { // each square's trees in the version its distance calls for
    for (const q of blocks) if (q.far) {
      const far = q.far.visible = away(q, p) > ALL_TREES;
      for (const c of q.cells) if (c.lod) { const d = far ? 1e9 : away(c, p), k = far ? -1 : d < NEAR_TREES ? 0 : d < ALL_TREES ? 1 : 2; c.lod.forEach((m, i) => { m.visible = i === k; }); }
    }
  };
  return { ground: landMat(paint(pack, rings), m), update, meshes: group.children, stats: { boxes: nB, trees: nT } };
}
