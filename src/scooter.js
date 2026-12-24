// The scooter: a stand-up electric one like the shared Veos at New Haven's kerbs. Its parts and measurements, read off a side
// view of the real thing. player.js rides it. One SkinnedMesh, drawn with figure.js's material: one draw call (+1 in the shadow pass).
import * as THREE from 'three';
import { Q, PI, T, seg, v, decal, Rig } from './figure.js';

const TEAL = '#22d6ca', BLACK = '#26282c', DARK = '#1b1c1f', PAD = '#55595e', STRIPE = '#979ba0', PART = '#3b3e43', TYRE = '#1d1e21', RIM = '#8d9299', RED = '#d0231d', WHITE = '#f3efe6';

// Scooter-local frame: +z forward, +x left, origin on the ground midway between the tyre contacts.
export const WR = 0.127, HUB = 0.511;
const DECK = 0.205;                                   // the deck's top, where the rider's soles are
const HEAD = v(0, 0.334, 0.4385), RAKE = 0.241;       // a point of the steering axis, and its lean back (13.8 degrees)
const AXIS = v(0, Math.cos(RAKE), -Math.sin(RAKE)), AHEAD = v(0, Math.sin(RAKE), Math.cos(RAKE)); // up the stem; square to it, forward
const BAR = v(0, 1.143, 0.276);                       // the middle of the handlebar

// A solid through rings of points (the same number in each, the same way round), flat-faced, closed at both ends
function loft(rings) {
  const P = [], n = rings[0].length, tri = (a, b, c) => { for (const p of [a, b, c]) P.push(p.x, p.y, p.z); };
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < n; k++) {
    const a = rings[i][k], b = rings[i][(k + 1) % n], c = rings[i + 1][k], d = rings[i + 1][(k + 1) % n];
    tri(a, b, d); tri(a, d, c);
  }
  const A = rings[0], Z = rings[rings.length - 1];
  for (let k = 1; k + 1 < n; k++) { tri(A[0], A[k + 1], A[k]); tri(Z[0], Z[k], Z[k + 1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals();
  return g;
}

export function buildScooter() {
  const R = new Rig(), B = {}, RH = v(0, WR, -HUB), FH = v(0, WR, HUB), KP = v(0.06, 0.086, -0.335);
  B.root = R.bone('frame', null, 0, 0, 0);
  B.fork = R.bone('fork', B.root, HEAD.x, HEAD.y, HEAD.z);
  B.fWheel = R.bone('fWheel', B.fork, FH.x, FH.y, FH.z);
  B.rWheel = R.bone('rWheel', B.root, RH.x, RH.y, RH.z);
  B.kick = R.bone('kick', B.root, KP.x, KP.y, KP.z);
  const add = (g, b, c, tex) => R.add(g, b, c, tex), box = (x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) => T(new THREE.BoxGeometry(w, h, d), x, y, z, 1, 1, 1, rx, ry, rz);

  // ---- the frame, from the kicked-up tail along the deck and up to the stem. Each station of the side profile: a point on its upper
  // line and one on its lower line, as [z, y], and half the width there.
  const across = ([[tz, ty], [bz, by], w]) => [v(w, ty, tz), v(-w, ty, tz), v(-w, by, bz), v(w, by, bz)];
  add(loft([ // the battery box and neck, black
    [[-0.447, 0.302], [-0.458, 0.286], 0.050], [[-0.412, 0.258], [-0.432, 0.232], 0.078], [[-0.345, 0.178], [-0.384, 0.118], 0.088], [[-0.285, 0.140], [-0.366, 0.074], 0.09],
    [[0.238, 0.135], [0.245, 0.0745], 0.09], [[0.270, 0.156], [0.288, 0.088], 0.09], [[0.296, 0.196], [0.330, 0.142], 0.088], [[0.378, 0.400], [0.408, 0.312], 0.044], [[0.372, 0.472], [0.424, 0.352], 0.032]].map(across)), B.root, BLACK);
  add(loft([ // the grey grip pad you stand on
    [[-0.441, 0.331], [-0.448, 0.306], 0.045], [[-0.404, 0.306], [-0.424, 0.262], 0.068], [[-0.292, 0.2175], [-0.320, 0.158], 0.0835], [[-0.262, DECK], [-0.270, 0.148], 0.085],
    [[0.238, DECK], [0.246, 0.146], 0.085], [[0.2625, 0.2175], [0.286, 0.174], 0.085], [[0.374, 0.402], [0.393, 0.386], 0.044]].map(across)), B.root, PAD);
  { const y = DECK + 0.0015, g = loft([[v(0.085, y, -0.084), v(0.085, y, -0.028), v(0.085, y - 0.004, -0.028), v(0.085, y - 0.004, -0.084)], [v(-0.085, y, 0.010), v(-0.085, y, 0.066), v(-0.085, y - 0.004, 0.066), v(-0.085, y - 0.004, 0.010)]]); add(g, B.root, STRIPE); } // its pale slanting stripe
  // the teal rail round it: down from the stem, along the deck, up the tail and round its end
  const RAIL = [[[0.367, 0.484], [0.403, 0.490], 0.037], [[0.3805, 0.418], [0.4175, 0.416], 0.050], [[0.267, 0.182], [0.309, 0.179], 0.097], [[0.2555, 0.1645], [0.288, 0.1385], 0.100], [[0.236, 0.153], [0.250, 0.1155], 0.101],
    [[-0.264, 0.156], [-0.272, 0.120], 0.101], [[-0.298, 0.1615], [-0.320, 0.129], 0.101], [[-0.325, 0.1765], [-0.352, 0.153], 0.100], [[-0.419, 0.277], [-0.449, 0.285], 0.086], [[-0.446, 0.317], [-0.468, 0.311], 0.066]];
  for (const s of [1, -1]) add(loft([...RAIL.map(([u, l, w]) => [v(w * s, u[1], u[0]), v(w * s, l[1], l[0]), v((w - 0.018) * s, l[1], l[0]), v((w - 0.018) * s, u[1], u[0])]),
    [v(0.034 * s, 0.334, -0.4505), v(0.036 * s, 0.318, -0.4745), v(0.030 * s, 0.314, -0.458), v(0.028 * s, 0.328, -0.440)], [v(0, 0.337, -0.4525), v(0, 0.321, -0.4775), v(0, 0.317, -0.461), v(0, 0.331, -0.442)]]), B.root, TEAL);
  add(loft([[v(0.062, 0.304, -0.466), v(-0.062, 0.304, -0.466), v(-0.05, 0.300, -0.44), v(0.05, 0.300, -0.44)], [v(0.087, 0.222, -0.424), v(-0.087, 0.222, -0.424), v(-0.08, 0.222, -0.40), v(0.08, 0.222, -0.40)]]), B.root, RED, -1); // the tail light, under its end: lit at night
  for (const s of [1, -1]) {
    add(loft([0.0605, 0.0515].map(x => [[-0.544, 0.118], [-0.533, 0.136], [-0.505, 0.141], [-0.383, 0.137], [-0.383, 0.080], [-0.505, 0.0835], [-0.533, 0.0885], [-0.544, 0.105]].map(([z, y]) => v(x * s, y, z)))), B.root, TEAL); add(box(0.0605 * s, 0.112, -0.448, 0.003, 0.018, 0.074, -0.03), B.root, DARK); // the arms that hold the rear wheel
    add(seg(v(0.05 * s, WR, -HUB), v(0.066 * s, WR, -HUB), 0.017, 0.015, 7), B.root, PART);
  }

  // ---- the stem, turning with the handlebar: a chamfered tube that opens into the wedge-shaped head
  const ring = (y, z, deep, wide, c = 0.011) => { // round (y, z): half its depth (along AHEAD) and width, corners cut by c
    const p = (x, d) => v(x, y, z).addScaledVector(AHEAD, d);
    return [p(wide, deep - c), p(wide - c, deep), p(c - wide, deep), p(-wide, deep - c), p(-wide, c - deep), p(c - wide, -deep), p(wide - c, -deep), p(wide, c - deep)];
  };
  add(loft([ring(0.322, 0.4415, 0.037, 0.032), ring(0.60, 0.3733, 0.0345, 0.029), ring(1.005, 0.2740, 0.0335, 0.028), ring(1.095, 0.2555, 0.052, 0.034, 0.013), ring(1.180, 0.2390, 0.066, 0.041, 0.015)]), B.fork, BLACK);
  { const c = v(0, 1.1815, 0.2385), q = (x, d, u) => v(x, c.y, c.z).addScaledVector(AHEAD, d).addScaledVector(AXIS, u), pl = (w, d0, d1, u) => loft([[q(w, d0, u), q(w, d1, u), q(-w, d1, u), q(-w, d0, u)], [q(w, d0, u - 0.004), q(w, d1, u - 0.004), q(-w, d1, u - 0.004), q(-w, d0, u - 0.004)]]);
    add(pl(0.034, -0.056, 0.056, 0.003), B.fork, PART); add(pl(0.024, -0.03, 0.022, 0.0045), B.fork, '#c9d3d6'); } // its lid and little display
  for (const s of [1, -1]) { // "veo" down both sides of the stem, the o in the frame's teal: the tops of the letters to the viewer's right
    const L = 0.148, mid = v(0, 0.8253, 0.3178), m = new THREE.Matrix4().makeBasis(AXIS.clone().negate(), AHEAD.clone().multiplyScalar(-s), v(s, 0, 0));
    for (const [a, b, c] of [[0, 0.658, WHITE], [0.658, 1, TEAL]]) { // the part of the word from a to b of its length
      const g = new THREE.PlaneGeometry(L * (b - a), L * 0.3), uv = g.attributes.uv;
      for (let i = 0; i < 4; i++) uv.setXY(i, a + uv.getX(i) * (b - a), 0.2 + uv.getY(i) * 0.6);
      g.translate(L * ((a + b) / 2 - 0.5), 0, 0).applyMatrix4(m).translate(mid.x + 0.0302 * s, mid.y, mid.z); add(decal(g, 'veo'), B.fork, c, BLACK);
    }
  }
  // handlebar, grips, brake levers, the thumb throttle
  add(seg(v(-0.17, BAR.y, BAR.z), v(0.17, BAR.y, BAR.z), 0.0125, 0.0125, 7), B.fork, PART);
  for (const s of [1, -1]) {
    add(seg(v(0.158 * s, BAR.y, BAR.z), v(0.282 * s, BAR.y, BAR.z), 0.0175, 0.0165, 8), B.fork, DARK);
    add(seg(v(0.118 * s, BAR.y, BAR.z), v(0.146 * s, BAR.y, BAR.z), 0.019, 0.019, 7), B.fork, DARK);
    add(seg(v(0.132 * s, BAR.y - 0.004, BAR.z + 0.012), v(0.158 * s, BAR.y - 0.018, BAR.z + 0.056), 0.008, 0.007, 4), B.fork, PART);
    add(seg(v(0.158 * s, BAR.y - 0.018, BAR.z + 0.056), v(0.262 * s, BAR.y - 0.038, BAR.z + 0.074), 0.007, 0.005, 4), B.fork, PART);
  }
  add(box(-0.150, BAR.y - 0.012, BAR.z - 0.022, 0.014, 0.016, 0.026, 0.4), B.fork, PART);

  // ---- the front end: the arch over the wheel with its red band, the two legs, the mudguard
  { const f = d => AHEAD.clone().multiplyScalar(d), arch = (out, into, z0, z1) => loft(out.map(([x, y], i) => [[x, y, z1], into[i].concat(z1), into[i].concat(z0), [x, y, z0]].map(([a, b, d]) => v(a, b, 0.4575 + (0.334 - b) * 0.25).add(f(d)))));
    const O = [[-0.080, 0.236], [-0.079, 0.300], [-0.048, 0.349], [0.048, 0.349], [0.079, 0.300], [0.080, 0.236]], I = [[-0.050, 0.236], [-0.050, 0.284], [-0.032, 0.306], [0.032, 0.306], [0.050, 0.284], [0.050, 0.236]];
    add(arch(O, I, -0.032, 0.03), B.fork, BLACK); add(box(0, 0.312, 0.4165, 0.092, 0.05, 0.062, RAKE + 0.35), B.fork, BLACK);
    add(arch([[-0.0745, 0.256], [-0.0735, 0.297], [-0.046, 0.3405], [0.046, 0.3405], [0.0735, 0.297], [0.0745, 0.256]], [[-0.0605, 0.256], [-0.0605, 0.291], [-0.040, 0.324], [0.040, 0.324], [0.0605, 0.291], [0.0605, 0.256]], 0.02, 0.0325), B.fork, RED); }
  for (const s of [1, -1]) {
    add(seg(v(0.066 * s, 0.262, 0.4765), v(0.064 * s, 0.140, 0.506), 0.022, 0.018, 7), B.fork, DARK);
    add(seg(v(0.064 * s, 0.154, 0.503), v(0.061 * s, 0.092, 0.519), 0.026, 0.018, 7), B.fork, BLACK);
  }
  const guard = (hub, bone, w, L) => add(loft(L.map(([deg, r0, r1]) => { const a = deg / 180 * PI, p = (x, r) => v(x, hub.y + r * Math.sin(a), hub.z + r * Math.cos(a)); return [p(w, r0), p(w, r1 - 0.006), p(w - 0.008, r1), p(0.008 - w, r1), p(-w, r1 - 0.006), p(-w, r0)]; })), bone, '#303338'); // [degrees round the hub from straight ahead, its inner and outer radius]
  guard(FH, B.fork, 0.042, [[43, 0.134, 0.141], [56, 0.124, 0.147], [74, 0.117, 0.151], [96, 0.112, 0.156], [118, 0.108, 0.161], [140, 0.106, 0.163], [158, 0.107, 0.159], [174, 0.120, 0.151]]);
  guard(RH, B.root, 0.044, [[46, 0.122, 0.160], [66, 0.123, 0.163], [88, 0.124, 0.163], [108, 0.126, 0.161], [126, 0.135, 0.158], [138, 0.150, 0.155]]);

  // ---- wheels: fat tyres; an open five-spoked rim in front, the hub motor behind
  const tyre = (hub, bone) => add(T(new THREE.TorusGeometry(WR - 0.03, 0.03, 8, 22).rotateY(PI / 2), hub.x, hub.y, hub.z), bone, TYRE);
  const disc = (hub, bone, r, w, c, n) => add(T(new THREE.CylinderGeometry(r, r, w, n).rotateZ(PI / 2), hub.x, hub.y, hub.z), bone, c);
  tyre(FH, B.fWheel); tyre(RH, B.rWheel);
  add(T(new THREE.TorusGeometry(0.0725, 0.0065, 4, 20).scale(1, 1, 3).rotateY(PI / 2), FH.x, FH.y, FH.z), B.fWheel, RIM);
  disc(FH, B.fWheel, 0.036, 0.08, PART, 10);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; add(new THREE.BoxGeometry(0.022, 0.054, 0.015).translate(0, 0.045, 0).rotateX(a).translate(FH.x, FH.y, FH.z), B.fWheel, PART); }
  disc(RH, B.rWheel, 0.082, 0.05, '#33363b', 16); disc(RH, B.rWheel, 0.046, 0.066, BLACK, 10);
  for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.054, 0.014, 0.014).translate(0, 0.063, 0).rotateX(i / 3 * 2 * PI).translate(RH.x, RH.y, RH.z), B.rWheel, '#54585e'); // three bolts: you see it turn

  // ---- kickstand (left): built pointing down; the bone folds it up under the deck
  const kd = v(0.62, -1, -0.12).normalize(), lean = 0.085, tn = Math.tan(lean);
  const KL = (KP.x * tn - KP.y) / (kd.y - kd.x * tn); // reaches the ground with the scooter leaned onto it
  add(box(KP.x - 0.002, KP.y - 0.004, KP.z - 0.006, 0.03, 0.036, 0.042), B.root, DARK);
  add(seg(KP, KP.clone().addScaledVector(kd, KL), 0.009, 0.0075, 5), B.kick, RIM);
  add(box(KP.x + kd.x * KL, KP.y + kd.y * KL + 0.004, KP.z + kd.z * KL, 0.03, 0.01, 0.022), B.kick, DARK);
  const mesh = R.build();
  B.kickUp = new Q().setFromUnitVectors(kd, v(-0.05, 0.02, 1).normalize());
  return { mesh, B, G: { DECK, AXIS, HEAD, BAR, gripX: 0.226 }, parkRoll: -lean };
}
