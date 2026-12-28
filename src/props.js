// Street furniture: benches, lamps, signs, signals, bike racks... where OpenStreetMap has them, plus lanterns along the college
// walks (tools/place.mjs settles every spot). Tiny vertex-coloured prototypes; each kind is one instanced mesh, refilled with what is in range as you travel, so the
// whole city's furniture costs about one draw call a kind.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, FOG, SHADOW, at, segGeo } from './kit.js';
import { LIGHT } from './light.js';
import { SNOW, snow } from './season.js';
import { bakeNightLights } from './sky.js';
import { LOD } from './forest.js';
import { col3, pick } from './util.js';

const V3 = THREE.Vector3, uReach = { value: 1 }; // uReach: LOD.props
export const PROP_MAT = new THREE.ShaderMaterial({
  uniforms: { ...U, uReach },
  vertexShader: /* glsl */`attribute vec4 aCol; attribute float aEmit; uniform float uReach; varying vec3 vWorld, vN, vCol; varying float vEmit; // aCol.w: how far this kind is drawn (m)
    void main(){ mat4 m = modelMatrix; float k = 1.0;
      #ifdef USE_INSTANCING
      m = modelMatrix * instanceMatrix; float far = aCol.w * uReach; k = 1.0 - smoothstep(far * 0.86, far * 0.97, distance(m[3].xyz, cameraPosition)); // grows out of the ground at the edge of its range, never pops
      #endif
      vEmit = aEmit < -1.5 ? (aEmit < -2.5) == (abs(m[2].x) < abs(m[2].z)) ? -0.6 : 0.0 : aEmit; // a traffic light: red (-2) for one street, green (-3) for the other
      vec4 wp = m * vec4(position * k, 1.0); vWorld = wp.xyz; vN = normalize(mat3(m) * normal); vCol = aCol.rgb;
      #ifdef USE_INSTANCING_COLOR
      if (aCol.r < 0.0) vCol = instanceColor; // -1: painted in the instance's own colour
      #endif
      gl_Position = projectionMatrix * viewMatrix * wp; }`,
  fragmentShader: /* glsl */`${FOG}${SHADOW}
    uniform vec3 uLightDir, uShadeColor, uSunTint; uniform float uShade, uNight; varying vec3 vWorld, vN, vCol; varying float vEmit;
    ${LIGHT}${SNOW}
    void main(){ // lanterns (aEmit) glow warm at night, bright enough for a touch of bloom; what has aEmit < 0 in its own colour
      vec3 e = abs(vEmit) * smoothstep(0.05, 0.5, uNight) * (vEmit < 0.0 ? vCol * vCol * 2.6 : mix(vec3(2.4, 1.55, 0.7), vec3(2.6, 1.3, 0.42), uLampWarm) * (0.85 + 0.15 * normalize(vN).y));
      gl_FragColor = vec4(applyFogE(light(${snow('vCol', 'normalize(vN)')}, normalize(vN), 0.0), e, vWorld), 1.0); }`,
});
function proto(parts) { // [[geometry, hex | null (instance colour), emissive? (< 0: in its own colour)], ...] -> one geometry with aCol, aEmit
  return mergeGeometries(parts.map(([g, hex, emit = 0]) => {
    g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k);
    const c = hex ? col3(hex) : [-1, -1, -1], n = g.attributes.position.count;
    g.setAttribute('aCol', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => c).flat(), 3));
    g.setAttribute('aEmit', new THREE.Float32BufferAttribute(new Float32Array(n).fill(emit), 1));
    return g;
  }));
}
const DARK = '#2f2b26', STEEL = '#9a9fa3';
const plate = (r, n, spin) => new THREE.CylinderGeometry(r, r, 0.02, n).rotateY(spin).rotateX(Math.PI / 2); // flat sign facing +z
const PROTOS = {
  lamp: proto([[at(new THREE.CylinderGeometry(0.16, 0.16, 0.45, 8), 0, 0.22, 0), DARK], [at(new THREE.CylinderGeometry(0.05, 0.06, 3.3, 6), 0, 2.1, 0), DARK],
    [at(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 8), 0, 3.81, 0), DARK], [at(new THREE.CylinderGeometry(0.25, 0.18, 0.55, 4, 1, false, Math.PI / 4), 0, 4.15, 0), '#f3ead2', 1],
    [at(new THREE.ConeGeometry(0.32, 0.3, 4, 1, false, Math.PI / 4), 0, 4.57, 0), DARK]]),
  bike: proto([[at(new THREE.TorusGeometry(0.34, 0.03, 4, 14), -0.52, 0.34, 0), '#1d1d1d'], [at(new THREE.TorusGeometry(0.34, 0.03, 4, 14), 0.52, 0.34, 0), '#1d1d1d'],
    [segGeo(new V3(-0.52, 0.34, 0), new V3(0.05, 0.36, 0), 0.025, 0.025, 4), null], [segGeo(new V3(0.05, 0.36, 0), new V3(-0.12, 0.9, 0), 0.025, 0.025, 4), null],
    [segGeo(new V3(-0.12, 0.88, 0), new V3(0.42, 0.88, 0), 0.025, 0.025, 4), null], [segGeo(new V3(0.42, 0.95, 0), new V3(0.52, 0.34, 0), 0.025, 0.025, 4), null],
    [segGeo(new V3(0.05, 0.36, 0), new V3(0.44, 0.86, 0), 0.025, 0.025, 4), null],
    [at(new THREE.BoxGeometry(0.06, 0.05, 0.55), 0.44, 1.0, 0), '#1d1d1d'], [at(new THREE.BoxGeometry(0.25, 0.05, 0.12), -0.14, 0.94, 0), '#1d1d1d']]),
  rack: proto([[at(new THREE.BoxGeometry(10, 0.05, 0.06), 0, 0.03, -0.25), '#a6a9a8'], [at(new THREE.BoxGeometry(10, 0.05, 0.06), 0, 0.03, 0.25), '#a6a9a8'],
    ...Array.from({ length: 13 }, (_, i) => [[-0.22, 0.22].map(dz => at(new THREE.BoxGeometry(0.045, 0.85, 0.045), -4.5 + i * 0.75, 0.43, dz)), at(new THREE.BoxGeometry(0.045, 0.045, 0.49), -4.5 + i * 0.75, 0.85, 0)]).flat(2).map(g => [g, '#a6a9a8'])]),
  bench: proto([[at(new THREE.BoxGeometry(1.8, 0.06, 0.45), 0, 0.44, 0), '#9a7552'], [at(new THREE.BoxGeometry(1.8, 0.4, 0.05), 0, 0.72, -0.24), '#9a7552'],
    [at(new THREE.BoxGeometry(0.06, 0.8, 0.6), -0.85, 0.4, -0.03), DARK], [at(new THREE.BoxGeometry(0.06, 0.8, 0.6), 0.85, 0.4, -0.03), DARK]]),
  // street furniture mapped in OSM (tools/pack_furniture.py): faces +z, origin on the ground
  stop: proto([[at(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 6), 0, 1.2, -0.05), STEEL],
    [at(plate(0.4, 8, Math.PI / 8), 0, 2.15, -0.01), '#f4f1ea'], [at(plate(0.37, 8, Math.PI / 8), 0, 2.15, 0.006), '#b8262c'],
    ...[-0.135, -0.045, 0.045, 0.135].map(x => [at(new THREE.BoxGeometry(0.065, 0.13, 0.01), x, 2.15, 0.024), '#f4f1ea'])]), // S T O P, as four letter blocks
  yield: proto([[at(new THREE.CylinderGeometry(0.035, 0.035, 2.3, 6), 0, 1.15, -0.045), STEEL],
    [at(plate(0.5, 3, Math.PI / 2), 0, 2.05, -0.005), '#b8262c'], [at(plate(0.3, 3, Math.PI / 2), 0, 2.07, 0.012), '#f4f1ea']]),
  signal: proto([[at(new THREE.CylinderGeometry(0.08, 0.1, 3.4, 8), 0, 1.7, 0), '#43474a'], [at(new THREE.BoxGeometry(0.34, 0.95, 0.24), 0, 3.0, 0.05), '#2c2f31'],
    ...[['#d8352a', 3.28, -2], ['#e2a52a', 3.0], ['#3fae6a', 2.72, -3]].map(([c, y, lit]) => [at(plate(0.09, 10, 0), 0, y, 0.18), c, lit])]),
  picnic: proto([[at(new THREE.BoxGeometry(1.8, 0.05, 0.76), 0, 0.75, 0), '#94704c'], ...[-0.62, 0.62].map(z => [at(new THREE.BoxGeometry(1.8, 0.045, 0.28), 0, 0.45, z), '#94704c']),
    ...[-0.7, 0.7].flatMap(x => [[at(new THREE.BoxGeometry(0.06, 0.06, 1.55), x, 0.4, 0), '#7d5d3e'], [at(new THREE.BoxGeometry(0.06, 0.78, 0.06), x, 0.38, -0.2), '#7d5d3e'], [at(new THREE.BoxGeometry(0.06, 0.78, 0.06), x, 0.38, 0.2), '#7d5d3e']])]),
  bollard: proto([[at(new THREE.CylinderGeometry(0.1, 0.11, 0.9, 8), 0, 0.45, 0), '#55595c'], [at(new THREE.SphereGeometry(0.1, 8, 4, 0, 6.3, 0, 1.6), 0, 0.9, 0), '#55595c']]),
  hoop: proto([[at(new THREE.BoxGeometry(0.045, 0.82, 0.045), -0.3, 0.41, 0), STEEL], [at(new THREE.BoxGeometry(0.045, 0.82, 0.045), 0.3, 0.41, 0), STEEL],
    [at(new THREE.BoxGeometry(0.645, 0.045, 0.045), 0, 0.82, 0), STEEL]]),
  busstop: proto([[at(new THREE.CylinderGeometry(0.04, 0.04, 2.3, 6), 0, 1.15, 0), STEEL], [at(new THREE.BoxGeometry(0.46, 0.34, 0.03), 0, 2.45, 0), '#00356b'],
    [at(new THREE.BoxGeometry(0.4, 0.06, 0.035), 0, 2.5, 0), '#f4f1ea']]),
  shelter: proto([[at(new THREE.BoxGeometry(3.2, 0.08, 1.5), 0, 2.45, 0), '#4b4f52'], [at(new THREE.BoxGeometry(3.2, 1.9, 0.04), 0, 1.35, -0.7), '#a9c3cf'],
    ...[-1.55, 1.55].map(x => [at(new THREE.BoxGeometry(0.07, 2.45, 0.07), x, 1.22, -0.7), '#4b4f52']), [at(new THREE.BoxGeometry(2.2, 0.05, 0.35), 0, 0.46, -0.48), '#94704c']]),
  bin: proto([[at(new THREE.CylinderGeometry(0.27, 0.25, 0.92, 10), 0, 0.46, 0), '#3e4a42'], [at(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 10), 0, 0.96, 0), '#2f3833']]),
  hydrant: proto([[at(new THREE.CylinderGeometry(0.13, 0.15, 0.62, 8), 0, 0.31, 0), '#c9a227'], [at(new THREE.SphereGeometry(0.14, 8, 4, 0, 6.3, 0, 1.6), 0, 0.62, 0), '#c9a227'],
    [at(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 6).rotateZ(Math.PI / 2), 0, 0.42, 0), '#c9a227']]),
  bluephone: proto([[at(new THREE.BoxGeometry(0.32, 2.5, 0.32), 0, 1.25, 0), '#1f4fa8'], [at(new THREE.BoxGeometry(0.26, 0.4, 0.04), 0, 1.35, 0.17), '#e9ecef'],
    [at(new THREE.CylinderGeometry(0.14, 0.14, 0.32, 8), 0, 2.66, 0), '#7fb6ff', -1], [at(new THREE.ConeGeometry(0.2, 0.12, 8), 0, 2.88, 0), '#1f4fa8']]),
  infoboard: proto([...[-0.65, 0.65].map(x => [at(new THREE.BoxGeometry(0.08, 1.8, 0.08), x, 0.9, 0), '#3d3a33']), [at(new THREE.BoxGeometry(1.3, 0.9, 0.06), 0, 1.35, 0), '#2f4a3a'],
    [at(new THREE.BoxGeometry(1.15, 0.75, 0.01), 0, 1.35, 0.035), '#e9e2cf']]),
  postbox: proto([[at(new THREE.BoxGeometry(0.5, 0.95, 0.5), 0, 0.6, 0), '#24467e'], [at(new THREE.CylinderGeometry(0.25, 0.25, 0.5, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), 0, 1.07, 0), '#24467e'],
    ...[-0.2, 0.2].map(x => [at(new THREE.BoxGeometry(0.05, 0.14, 0.4), x, 0.07, 0), '#1d2d4d'])]),
  drinking: proto([[at(new THREE.CylinderGeometry(0.16, 0.2, 0.85, 8), 0, 0.42, 0), '#9a9890'], [at(new THREE.CylinderGeometry(0.24, 0.16, 0.1, 10), 0, 0.88, 0), '#b9b7ae']]),
  sculpture: proto([[at(new THREE.BoxGeometry(1.3, 0.8, 1.3), 0, 0.4, 0), '#c7b08a'], [at(new THREE.IcosahedronGeometry(0.62, 0), 0, 1.45, 0, 0.8, 1.2, 0.7), '#5b4a36'],
    [at(new THREE.IcosahedronGeometry(0.35, 0), 0.25, 2.15, 0.1), '#5b4a36']]),
};
const BIKE_COLS = ['#2b2b2b', '#e9e7e1', '#00356b', '#2f5d8c', '#6f7a72', '#c8c3b5', '#3b5f3f', '#b8862f'].map(h => new THREE.Color(h));

const RANGE = { lamp: 340, bench: 220, rack: 170, bike: 150, signal: 300, sculpture: 300, shelter: 240, stop: 200, yield: 200, busstop: 200, bluephone: 220, picnic: 200, infoboard: 160, postbox: 140, bin: 130, hoop: 130, hydrant: 120, bollard: 120, drinking: 110 };
const SOLID = { picnic: 0.9, sculpture: 0.95, infoboard: 0.5, bluephone: 0.25, postbox: 0.3, lamp: 0.16, signal: 0.14, bench: 0.45, bin: 0.3, hydrant: 0.18, bollard: 0.12, stop: 0.06, yield: 0.06, busstop: 0.06, drinking: 0.22 }, TALL = { picnic: 0.8, sculpture: 3, infoboard: 2.2, bluephone: 2.8, postbox: 1.3, lamp: 4.4, signal: 3.4, bench: 0.46, bin: 1, hydrant: 0.75, bollard: 0.95, stop: 2.4, yield: 2.3, busstop: 2.7, drinking: 0.95 };

// pack: props.tpk, each thing in the spot tools/place.mjs found for it; ground(x, z): what it stands on; lights: the landmarks' own. Returns update(pos) with .shadowPass(on)
export function streetProps(scene, { pack: { meta: m, A }, ground, addSeg, layers, lights = [] }) {
  const kinds = new Map(), night = [...lights], CELL = 64, key = (i, j) => i * 100003 + j; let at = 0;
  for (const [type, n] of m.kinds) {
    const X = [], cells = new Map(); kinds.set(type, { X, cells });
    for (const end = at + n; at < end; at++) {
      const x = m.x0 + A.x[at] / m.u, z = m.z0 + A.z[at] / m.u, a = A.r[at] * Math.PI / 128, c = Math.cos(a), s = Math.sin(a), y = ground(x, z) + A.h[at] / 100, k = key(Math.floor(x / CELL), Math.floor(z / CELL)), l = cells.get(k);
      if (l) l.push(X.length); else cells.set(k, [X.length]); X.push([x, y, z, c, s, type === 'bike' ? pick((at * 0.6180339887) % 1, BIKE_COLS) : null]);
      if (type === 'lamp') night.push([x, y, z, 17, 8, 0.6]);
      if (type === 'shelter') addSeg(x - c * 1.6 - s * 0.7, z + s * 1.6 - c * 0.7, x + c * 1.6 - s * 0.7, z - s * 1.6 - c * 0.7, 0.2, y + 2.8); // its back wall
      if (SOLID[type]) addSeg(x, z, x, z, SOLID[type], y + TALL[type]);
    }
  }
  bakeNightLights(U, night);

  // one mesh a kind; the nearest come first in it, so the sun's shadow pass can stop early
  const sets = []; let lastX = 1e9, lastZ = 1e9, lastR = 0;
  for (const [type, { X, cells }] of kinds) {
    const g = PROTOS[type], n = g.attributes.position.count, range = RANGE[type], c4 = new Float32Array(n * 4), c3 = g.attributes.aCol.array; for (let i = 0; i < n; i++) { c4.set(c3.subarray(i * 3, i * 3 + 3), i * 4); c4[i * 4 + 3] = range; } g.setAttribute('aCol', new THREE.BufferAttribute(c4, 4));
    const most = Math.min(X.length, 1500), im = new THREE.InstancedMesh(g, PROP_MAT, most); im.frustumCulled = false; im.count = 0; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.userData.type = type;
    if (type === 'bike') im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(most * 3), 3).setUsage(THREE.DynamicDrawUsage);
    scene.add(im); (layers.props ??= []).push(im); sets.push({ type, X, cells, im, most, range, near: 0 });
  }
  const NEAR = 105, far = [];
  const fill = (S, pos) => {
    const R = S.range * LOD.props, M = S.im.instanceMatrix.array, C = S.im.instanceColor?.array; let n = 0; far.length = 0;
    const add = i => { if (n >= S.most) return; const [x, y, z, c, s, col] = S.X[i], o = n * 16; M.fill(0, o, o + 16); M[o] = c; M[o + 2] = -s; M[o + 5] = 1; M[o + 8] = s; M[o + 10] = c; M[o + 12] = x; M[o + 13] = y; M[o + 14] = z; M[o + 15] = 1; if (C) C.set([col.r, col.g, col.b], n * 3); n++; };
    for (let i = Math.floor((pos.x - R) / CELL); i <= Math.floor((pos.x + R) / CELL); i++) for (let j = Math.floor((pos.z - R) / CELL); j <= Math.floor((pos.z + R) / CELL); j++) for (const k of S.cells.get(key(i, j)) ?? []) { const d = (S.X[k][0] - pos.x) ** 2 + (S.X[k][2] - pos.z) ** 2; if (d < NEAR * NEAR) add(k); else if (d < R * R) far.push(k); }
    S.near = n; for (const k of far) add(k); S.im.count = n; S.im.visible = n > 0; S.im.instanceMatrix.clearUpdateRanges?.(); S.im.instanceMatrix.addUpdateRange?.(0, n * 16); S.im.instanceMatrix.needsUpdate = true; if (C) S.im.instanceColor.needsUpdate = true;
  };
  let next = 0;
  const update = pos => { // every 12 m of travel, a few kinds a frame
    if (LOD.props !== lastR || Math.hypot(pos.x - lastX, pos.z - lastZ) > 12) { const jump = Math.hypot(pos.x - lastX, pos.z - lastZ) > 60 || LOD.props !== lastR; lastX = pos.x; lastZ = pos.z; lastR = uReach.value = LOD.props; next = 0; if (jump) while (next < sets.length) fill(sets[next++], pos); }
    for (let k = 0; k < 4 && next < sets.length; k++) fill(sets[next++], pos);
  };
  update.shadowPass = on => { for (const S of sets) { S.all = on ? S.im.count : S.all; S.im.count = on ? S.near : S.all; S.im.visible = S.im.count > 0; } }; // thin shadows: past 100 m they are not worth drawing
  update.counts = () => Object.fromEntries(sets.map(S => [S.type, [S.X.length, S.im.count]]));
  update.relight = more => bakeNightLights(U, [...night, ...more]); // labs/landmarks.js: a landmark's floodlights changed
  return update;
}
