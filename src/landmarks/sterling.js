// Sterling Memorial Library (James Gamble Rogers, 1931), the head of Cross Campus: a cathedral of books. The entrance block is a
// church front with one great recessed arch, its nave and wings behind it are the measured building, and the book tower stands over
// them all: a square stack of strips of glass between stone piers, four corner towers and a small castle of roof houses on top.
// Plan and heights are off the 2023 laser scan, the fronts off photographs; heights in the comments are above the door sill.
import { headAt, ngon, offset, rect } from '../landmark-kit.js';

export const name = 'Sterling Memorial Library';
const X0 = -84.9, Z0 = -56.11, DEG = 60.81, C = Math.cos(DEG * Math.PI / 180), S = Math.sin(DEG * Math.PI / 180); // the portal: +z looks down the lawn
const world = r => r.map(([x, z]) => [X0 + x * C + z * S, Z0 - x * S + z * C]);
export const cuts = [[[-7.2, -7.9], [13.9, -7.9], [13.9, 10.4], [5, 10.4], [5, 1], [-7.2, 1]], [[-14.1, -84.8], [12.8, -84.8], [12.8, -33.5], [-14.1, -33.5]], [[-18.2, -6.2], [-16.2, -6.2], [-16.2, -4.6], [-18.2, -4.6]]].map(world); // the front with its flanks, the tower, the roof beside the front
const STONE = '#b5a283', LIME = '#dbcfb5', GLASS = '#3a424f';
export const styles = { r2840329: ['gothic', { wall: STONE, trim: LIME, roof: '#80857f', win: { type: 'tudor', w: 2, h: 1.9, sp: 3.7, sill: 0.95 }, floorH: 3.6, crenel: 0 }] };

export function build(k) {
  k.home(-85, -56); const p = k.at(X0, Z0, DEG, 1.6), n = p.near, B = 6.6, plain = { plain: true }, open = { plain: true, top: false };
  const base = { wall: STONE, trim: LIME, glass: GLASS, roof: '#8f8874', base: null, crenel: 0, win: { type: 'none' } }, of = (type, o = {}) => k.style('gothic', { ...base, wall: LIME, mat: 'plain', ...o, win: { type, w: 2, h: 5, sp: 9, sill: 1 } });
  const granite = k.style('gothic', base), coursed = k.style('gothic', { ...base, trim: '#c4b493' }), lime = k.style('gothic', { ...base, wall: LIME, mat: 'ashlar', roof: LIME }), dim = k.style('gothic', { ...base, wall: '#bfb195', trim: '#c5b89c', mat: 'ashlar', roof: '#bfb195' }), deep = k.style('gothic', { ...base, wall: '#a08f73', trim: '#a08f73', mat: 'ashlar', roof: '#a08f73' }), dark = k.style('gothic', { ...base, wall: '#7f796e', trim: '#878175', mat: 'plain', roof: '#7f796e' }), pier = k.style('gothic', { ...base, wall: '#ddd2ba', trim: '#e3d9c3', mat: 'plain', roof: '#ddd2ba' }), navy = k.style('gothic', { ...base, wall: '#2f466e', trim: '#2f466e', mat: 'plain' });
  const tracery = of('tracery', { trim: '#c4b698' }), strip = of('curtain_wall', { glass: '#46505f' }), niche = of('door', { doorCol: '#968a72' }), gold = of('door', { doorCol: '#dcc494' }), oak = of('door', { doorCol: '#7d5730', wall: '#b3a68b' }), slot = of('door', { doorCol: '#5a564e' }), lancet = of('arched');
  const slate = k.style('gothic', { ...base, roof: '#6d7678' }), copper = k.style('gothic', { ...base, wall: '#739a88', trim: '#739a88', roof: '#739a88', roofMat: 'plain', mat: 'plain' }), iron = k.style('gothic', { ...base, wall: '#3d3a37', trim: '#3d3a37', mat: 'plain' }), flag = k.style('gothic', { ...base, wall: '#a9a498', trim: '#bdb8ac', mat: 'plain', roof: '#bdb8ac' });
  const topping = (fr, x, z, w, d, y0, y1, roof = lime) => { fr.box(x, z, w, d, y0, y1, lime, { plain: true, roof }); fr.cap(rect(x, z, w, d), y0, lime, { up: false }); }; // a coping stone, closed below
  const figure = (fr, x, z, y, h, s) => fr.lathe(x, z, [[0.17, 0], [0.13, 0.3], [0.17, 0.62], [0.18, 0.76], [0.07, 0.82], [0.085, 0.9], [0.06, 0.97], [0, 1]].map(([r, t]) => [r * h, y + t * h]), s, { n: 8, soft: true }); // a robed figure
  const lantern = (fr, x, y, z) => { fr.box(x, z, 0.22, 0.2, y, y + 0.46, iron, open); fr.box(x, z, 0.15, 0.24, y + 0.06, y + 0.4, gold, { plain: true, flags: k.F.GLOW }); fr.spire(rect(x, z, 0.3, 0.28), y + 0.46, y + 0.64, iron, { flags: k.F.PLAIN }); fr.box(x, z - 0.06, 0.06, 0.12, y - 0.2, y, iron, plain); };
  // the face between two arches of the same middle, one behind the other: a soffit, a splay or a flat order. a, b: [half width, springing, rise, z]
  const arch = ([r, sp, q], y0) => [[-r, y0], ...Array.from({ length: 11 }, (_, i) => { const x = r * Math.sin((i / 10 - 0.5) * Math.PI); return [x, sp + headAt(x, r, q)]; }), [r, y0]];
  const order = (fr, x, y0, a, b, s) => { const A = arch(a, y0), D = arch(b, y0); for (let i = 0; i + 1 < A.length; i++) fr.face([[x + A[i][0], A[i][1], a[3]], [x + A[i + 1][0], A[i + 1][1], a[3]], [x + D[i + 1][0], D[i + 1][1], b[3]], [x + D[i][0], D[i][1], b[3]]], s, { out: [-(A[i][0] + A[i + 1][0]) * 0.02, i && i < 11 ? -0.1 : 0, 0.3] }); };

  // ---- the entrance block: rubble granite, limestone in the middle, 17 m high, stepping out at the corners in three weathered stages
  for (const t of [-1, 1]) p.wall(t < 0 ? [-B, 0] : [3.57, 0], t < 0 ? [-3.57, 0] : [B, 0], -1.5, 16.1, granite, plain);
  p.prism(rect(0, -4.2, B * 2, 8.4), -1.5, 16.1, granite, { plain: true, roof: slate, sides: i => i ? null : false }); p.parapet(rect(0, -4.2, B * 2, 8.4), 16.1, 0.85, lime, { th: 0.45 });
  p.spire(rect(-0.05, -4.05, 9.6, 5.9), 16.15, 19.6, slate); p.box(-0.05, -4.05, 0.6, 0.6, 19.2, 19.75, lime, plain); figure(p, -0.05, -4.05, 19.75, 1.7, dark); // the slate pyramid and its statue
  for (const t of [-1, 1]) for (const z of [-0.95, -7.4]) p.at(t * B, z, t * 90).buttress(0, 0, -1.5, 14.2, 1.7, 2.4, granite, { steps: [[7.6, 2.4], [10.3, 1.5], [14.4, 0.85]] });
  // the great arch: a hood mould, four orders and a deep splay back to the window, 2.1 m behind the wall
  p.arches([-3.57, 0], [3.57, 0], 4.3, 16.1, lime, { w: 7, spring: 4.9, rise: 4.15, depth: 0.1, back: false });
  [[3.5, 9.2, 4.15, 0], [3.4, 9.2, 4.05, -0.35], [3.1, 9.05, 3.85, -0.4], [3.05, 9, 3.8, -0.85], [2.78, 8.8, 3.6, -0.9], [2.45, 8.3, 3.35, -2.05]].forEach((a, i, l) => i && order(p, 0, 4.3, l[i - 1], a, [dim, dim, deep, dim, deep][i - 1]));
  { const at = (r, q, z) => Array.from({ length: 9 }, (_, i) => { const x = r * Math.sin((i / 8 - 0.5) * Math.PI * 0.6); return [x, 9.2 + headAt(x, r, q), z]; }), a = at(3.45, 4.1, 0.2), b = at(3.72, 4.4, 0.2), c = at(3.8, 4.5, 0), d = at(3.5, 4.15, 0); // it goes over the head only and turns level into the buttresses
    for (let i = 0; i < 8; i++) { p.face([a[i], a[i + 1], b[i + 1], b[i]], lime, { out: [0, 0, 1] }); n.face([b[i], b[i + 1], c[i + 1], c[i]], lime, { out: [a[i][0], 3, 0] }); n.face([a[i], a[i + 1], d[i + 1], d[i]], dim, { out: [-a[i][0], -3, 0] }); }
    for (const t of [-1, 1]) p.box(t * (3.62 + b[8][0] - 0.24) / 2, 0.1, 3.62 - b[8][0] + 0.24, 0.2, a[8][1], b[8][1], lime, plain); }
  p.open(0, 4.35, -2.1, 4.7, 7.2, tracery, { rise: 3.2, m: 0.14, proud: 0.03 }); p.box(0, -1.85, 0.44, 0.4, 4.3, 9.3, lime, { ...open, sides: i => i === 2 ? false : null }); n.pinnacle(0, -1.85, 9.1, 0.42, 1.3, lime);
  p.cap([[-3.4, 0], [3.4, 0], [3.4, -2.1], [-3.4, -2.1]], 4.32, dim);
  for (const y of [5.7, 7.6]) { figure(n, 0, -1.55, y, 1, dim); n.pinnacle(0, -1.58, y + 1.05, 0.34, 0.75, dim); }

  // the screen with the two doors under it, its panels of ancient scripts, a scholar between them, and a turret at each end
  p.arches([-3.4, 0.62], [3.4, 0.62], 0.12, 4.75, lime, { n: 2, w: 2.62, spring: 2.05, rise: 1.02, depth: 0.42, back: false, trim: dim }); p.arches([-3.4, 0.2], [3.4, 0.2], 0.12, 3.5, dim, { n: 2, w: 2.1, spring: 2, rise: 0.78, depth: 0.5, back: false });
  p.cap(rect(0, 0.3, 6.8, 0.64), 4.75, lime);
  for (const t of [-1, 1]) {
    p.open(t * 1.7, 0.14, -0.28, 2.1, 2.76, oak, { rise: 0.78, m: 0.02, proud: 0.02 }); for (const q of [-0.5, 0.5]) { n.box(t * 1.7 + q, -0.24, 0.86, 0.05, 0.17, 0.44, copper, plain); n.box(t * 1.7 + q * 0.3, -0.24, 0.1, 0.06, 1.05, 1.4, iron, plain); } // planks, verdigris kick plates, iron locks
    for (const x of [0.38, 3.08]) lantern(n, t * x, 1.6, 0.86); // a lantern each side of a door
    order(n, t * 1.7, 2.1, [1.52, 2.17, 1.15, 0.76], [1.33, 2.17, 1.04, 0.76], dim); order(n, t * 1.7, 2.1, [1.52, 2.17, 1.15, 0.62], [1.52, 2.17, 1.15, 0.76], dim);
    for (const [x, w, top] of [[0.53, 0.4, 4.9], [1.15, 0.44, 5.02], [1.7, 0.6, 5.2], [2.25, 0.44, 5.02], [2.87, 0.4, 4.9]]) { // five carved panels: a scholar at work below, his script on the tablet above him; the middle three stand together
      n.box(t * x, 0.62, w, 0.1, 3.98, 4.68, dim, plain); n.box(t * x, 0.62, w, 0.1, 3.38, 3.92, dim, plain); n.box(t * x, 0.44, w + 0.1, 0.36, 4.75, top, lime, plain);
      if (t * x === 1.7) { for (const L of [[[-0.05, 4.06], [0.05, 4.06], [0.05, 4.6], [-0.05, 4.6]], [[-0.2, 4.36], [0.2, 4.36], [0.2, 4.46], [-0.2, 4.46]]]) n.face(L.map(([u, y]) => [t * x + u, y, 0.72]), deep, { out: [0, 0, 1] }); } else for (let i = 0; i < 6; i++) n.face([[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([u, v]) => [t * x + u * (w / 2 - (i % 3 ? 0.06 : 0.1)), 4.08 + i * 0.09 + v * 0.035, 0.72]), deep, { out: [0, 0, 1] });
      const r = w < 0.42 ? 0.44 : 0.4; for (const [L, m] of [[[[-0.1, 0], [0.1, 0], [0.12, 0.62], [0.05, 0.74], [-0.05, 0.74], [-0.12, 0.62]], lime], [Array.from({ length: 7 }, (_, i) => [0.06 * Math.sin(i * 0.9), 0.87 + 0.14 * Math.cos(i * 0.9)]), lime], [[[0.02, 0.3], [0.17, 0.36], [0.17, 0.46], [0.02, 0.4]], deep]]) n.face(L.map(([u, v]) => [t * x + u, 3.42 + v * r, m === deep ? 0.75 : 0.72]), m, { out: [0, 0, 1] });
    }
    for (const x of [0.84, 2.56]) n.box(t * x, 0.67, 0.12, 0.2, 3.36, 4.66, lime, plain);
    const o = (r, y0, y1, s = lime) => p.prism(ngon(t * 3.62, 0.72, r, 8), y0, y1, s, open); o(0.42, -1.5, 3.5); p.loft(ngon(t * 3.62, 0.72, 0.42, 8), 3.5, ngon(t * 3.62, 0.72, 0.56, 8), 3.8, dim, { flags: k.F.PLAIN }); o(0.56, 3.8, 5.5, dim); n.band(ngon(t * 3.62, 0.72, 0.56, 8), 5.4, 0.22, 0.09, lime); n.band(ngon(t * 3.62, 0.72, 0.42, 8), 2.2, 0.16, 0.07, lime);
    p.loft(ngon(t * 3.62, 0.72, 0.56, 8), 5.62, ngon(t * 3.62, 0.72, 0.42, 8), 6.05, dim, { flags: k.F.PLAIN }); p.spire(ngon(t * 3.62, 0.72, 0.42, 8), 6.05, 6.6, dim, { flags: k.F.PLAIN });
  }
  p.light(0, 0, 3, 8, 8, 0.45); // their light on the doorstep
  p.box(0, 0.62, 0.5, 0.42, 0.1, 2.35, lime, plain); n.box(0, 0.86, 0.46, 0.4, 2.35, 2.6, dim, plain); figure(n, 0, 0.9, 2.6, 1.55, lime); p.box(0, 0.8, 0.56, 0.56, 4.24, 5.5, dim, open); p.cap(rect(0, 0.8, 0.56, 0.56), 4.24, dim, { flags: k.F.PLAIN, up: false }); n.band(rect(0, 0.8, 0.56, 0.56), 4.62, 0.12, 0.05, lime); p.loft(rect(0, 0.8, 0.56, 0.56), 5.5, rect(0, 0.8, 0.34, 0.34), 5.8, dim, { flags: k.F.PLAIN }); p.spire(rect(0, 0.8, 0.34, 0.34), 5.8, 6.25, dim, { flags: k.F.PLAIN }); n.box(0, 0.85, 0.28, 0.06, 1.3, 1.8, iron, plain); n.box(0, 0.86, 0.2, 0.06, 1.36, 1.74, lime, plain);

  // the buttresses beside the arch: a gabled tabernacle on each, a niche with a gilded back above it
  for (const t of [-1, 1]) {
    const x = t * 4.3; p.buttress(x, 0, -1.5, 16.1, 1.36, 1, granite, { steps: [[2.5, 1.02], [7.2, 0.86], [15.4, 0.5]] });
    p.box(x, 0.52, 1.42, 1.04, 7.2, 9.7, lime, plain); p.face([[x - 0.78, 9.7, 1.06], [x + 0.78, 9.7, 1.06], [x, 11.3, 1.06]], lime, { out: [0, 0, 1] }); for (const q of [-1, 1]) p.face([[x + q * 0.8, 9.66, 1.08], [x + q * 0.8, 9.66, 0.3], [x, 11.32, 0.3], [x, 11.32, 1.08]], dim, { out: [q, 0.5, 0] });
    n.band(rect(x, 0.52, 1.42, 1.04), 7.05, 0.18, 0.08, lime, { slope: 0.08 }); n.cap(rect(x, 0.52, 1.42, 1.04), 7.05, lime, { up: false }); for (const q of [-0.34, 0.34]) { n.open(x + q, 7.45, 1.04, 0.42, 2, niche, { rise: 0.24, m: 0.07, proud: 0.08 }); n.box(x + q, 1.12, 0.46, 0.2, 8.7, 9.42, dark, plain); }
    n.open(x, 12.55, 0.5, 0.52, 1.75, gold, { rise: 0.26, m: 0.14, proud: 0.1 }); n.box(x, 0.66, 0.6, 0.34, 14.1, 14.85, dark, plain); n.spire(rect(x, 0.66, 0.66, 0.4), 14.85, 15.5, dim, { flags: k.F.PLAIN }); n.box(x, 0.6, 0.42, 0.3, 12.1, 12.4, dim, plain);
    for (let i = 0; i < 3; i++) n.box(t * (5.35 + i * 0.52), 0.05, 0.34, 0.1, 15.35, 15.8, dim, plain); // shields along the parapet
  }
  for (let i = -3; i <= 3; i++) { const x = i * 1.02, r = ngon(x, 0.06, 0.49, 8); p.prism(r, 16.35, 17.05, dark, open); p.spire(r, 17.05, 17.7, dark, { flags: k.F.PLAIN }); p.cap(r, 16.35, dark, { flags: k.F.PLAIN, up: false }); p.open(x, 14.95, 0, 0.46, 1.4, gold, { m: 0.04, proud: 0.05 }); } // seven canopied niches
  for (let i = -3; i <= 3; i++) for (const q of [-0.33, 0.33]) n.box(i * 1.02 + q, 0.06, 0.1, 0.12, 15.15, 16.4, lime, plain);
  for (const [c, l] of [[-2.05, 8], [0.12, 8], [2.2, 7]]) for (let i = 0; i < l; i++) { const x = c + (i - (l - 1) / 2) * 0.235; for (const q of [-0.055, 0.055]) n.face([[x + q - 0.02, 14.12, 0.05], [x + q + 0.02, 14.12, 0.05], [x + q + 0.02, (i * 5 + l) % 4 ? 14.4 : 14.5, 0.05], [x + q - 0.02, (i * 3 + l) % 4 ? 14.4 : 14.5, 0.05]], deep, { out: [0, 0, 1] }); } // the library's name in black letter
  for (let i = -6; i <= 6; i++) { const x = 3.25 * Math.sin(i * 0.225); n.ball(x, -0.36, 9.12 + headAt(x, 3.25, 3.95), 0.15, dim, { n: 6, m: 3 }); } // carved leaves in the hollow of the arch

  // ---- the flanks: a plain wall to the wings, and a low block each side of the forecourt with a row of small cusped lights
  p.prism([[-6.6, -8.4], [-6.6, -0.55], [-13.2, -0.55], [-13.2, 0.2], [-15, 0], [-14, -3.8], [-30.1, -3.8], [-30.1, -8.4], [-28.5, -8.6], [-28.5, -10.4], [-27.4, -8.1], [-15.5, -8], [-15.5, -10.4], [-14.1, -10.4], [-14.1, -11.7], [-10.9, -11.7], [-10.9, -8.3]], -1.5, 7.3, granite, { plain: true, roof: slate });
  p.prism([[6.6, -8.2], [6.6, -0.55], [13.4, -0.6], [13.8, -4.9], [13.8, -5.9], [12.8, -5.9], [12.8, -7.4], [11.3, -7.4], [11.3, -8.2]], -1.5, 7.3, granite, { plain: true, roof: slate });
  for (const t of [-1, 1]) {
    topping(n, t * 10, -0.66, 6.9, 0.36, 7.3, 7.6); for (let i = 0; i < 7; i++) n.box(t * (7.05 + i * 0.98), -0.68, 0.52, 0.32, 7.6, 7.95, lime, plain); p.box(t * 11.1, 4.65, 5.6, 10.4, -1.5, 3.9, granite, { plain: true, roof: slate }); topping(n, t * 11.1, 4.75, 5.8, 10.4, 3.9, 4.2, slate);
    for (let i = 0; i < 4; i++) n.open(t * 11.3 + (i - 1.5) * 0.74, 0.35, 9.85, 0.5, 2, lancet, { rise: 0.42, m: 0.12, proud: 0.06 });
    for (let i = 0; i < 6; i++) n.open(t * 8.3, 0.35, 3.6 + i * 0.8, 0.5, 2, lancet, { turn: -t * 90, rise: 0.42, m: 0.12, proud: 0.06 });
  }

  // ---- the wings along High Street: one row of tall windows of stone lights between stepped buttresses, a plain parapet over a string course
  for (const [a, b, x0, m] of [[-46.9, -16.65, -44.51, 8], [13.75, 42.5, 16.76, 7]]) {
    const c = (a + b) / 2; k.home(c * C - 80, -56 - c * S); p.box(c, 12.05, b - a, 0.9, -1.5, 8.7, granite, { plain: true, roof: lime }); topping(n, c, 12.05, b - a + 0.12, 1.06, 8.7, 8.92); n.box(c, 12.54, b - a, 0.14, 7.12, 7.3, dim, { plain: true, roof: dim });
    for (let i = 0; i < m; i++) { const x = x0 + i * 3.78; p.open(x, 2.5, 12.5, 2.2, 4.4, tracery, { m: 0.2, proud: 0.08 }); for (const y of [3.6, 5.8]) n.box(x, 12.6, 2.2, 0.06, y, y + 0.09, lime, plain); if (i) p.buttress(x - 1.89, 12.5, -1.5, 7.1, 0.74, 0.85, coursed, { steps: [[3.4, 0.85], [7.1, 0.55]] }); }
    for (const q of [0.22, 0.75]) { const x = a + (b - a) * q; n.box(x, 9.3, 0.95, 1.5, 8.6, 10.2, slate, { plain: true, roof: slate }); n.open(x, 9.62, 10.05, 0.62, 0.42, slot, { m: 0.08, proud: 0.03 }); } // two little louvres in the slates
  }
  k.home(-85, -45); for (const [r, w] of [ // where they turn back to the entrance: the same plain parapet, a narrow window to the street and one to the forecourt
    [[[-17.6, 11.7], [-16.62, 11.7], [-16.62, 9.35], [-14.4, 9.35], [-14.4, 7.85], [-12.88, 7.85], [-12.88, -0.5], [-17.6, -0.5]], [[-15.5, 4.7, 9.35, 1.2, 2.2, 0], [-12.88, 4.75, 4, 1.7, 2, 90]]],
    [[[17.6, 11.7], [13.72, 11.7], [13.72, 11.05], [12.42, 11.05], [12.42, 9.5], [12.88, 9.5], [12.88, -0.55], [17.6, -0.55]], [[12.88, 4.75, 4, 1.7, 2, 270]]]]) {
    p.prism(r, -1.5, 8.7, granite, { plain: true, roof: slate }); n.band(r, 8.7, 0.22, 0.09, lime); n.cap(r, 8.86, slate); for (const [x, y, z, a, h, turn] of w) p.open(x, y, z, a, h, tracery, { turn, m: 0.18, proud: 0.08 });
  }
  // the double gable of the Starr Reading Room behind them: coped, two slits and a finial on the first
  k.home(-95, -40); for (const [z, l, r, a, b, top, y0] of [[-7.5, -27.6, -15.3, 11.95, 11.75, 16.05, 7], [-16.2, -27.4, -15.3, 12.9, 12.9, 17.1, 11]]) {
    const c = -21.33; p.wall([l, z], [c, z], y0, [a, top], granite, plain); p.wall([c, z], [r, z], y0, [top, b], granite, plain); for (const [x, y, o] of [[l - 0.15, a - 0.1, -1], [r + 0.15, b - 0.1, 1]]) { const q = (u, w) => [[x, y + u, z + w], [c, top + u, z + w]], [A, D] = q(-0.05, 0.1), [E, F] = q(0.34, 0.1), [G, H] = q(0.34, -0.6), [I, J] = q(-0.3, -0.6); p.face([A, D, F, E], lime, { out: [0, 0, 1] }); p.face([A, D, [D[0], D[1], z - 0.02], [A[0], A[1], z - 0.02]], lime, { out: [0, -1, 0] }); p.face([E, F, H, G], lime, { out: [0, 1, 0] }); p.face([G, H, J, I], lime, { out: [0, 0, -1] }); p.face([[x - o * 0.15, y0, z], [x - o * 0.15, y0, z - 0.6], [x - o * 0.15, y, z - 0.6], [x - o * 0.15, y, z]], granite, { out: [o, 0, 0] }); p.face([[x - o * 0.15, y0, z - 0.6], [x - o * 0.4, y0, z - 0.6], [x - o * 0.4, y, z - 0.6], [x - o * 0.15, y, z - 0.6]], granite, { out: [0, 0, -1] }); }
    if (z > -10) { for (const q of [-0.5, 0.5]) p.open(c + q, 12.7, z, 0.36, 1.1, slot, { m: 0.1, proud: 0.06 }); p.box(c, z - 0.2, 0.3, 0.3, 16.2, 16.9, dark, plain); n.box(c, z - 0.2, 0.66, 0.16, 16.95, 17.12, dark, plain); p.spire(rect(c, z - 0.2, 0.34, 0.34), 16.9, 17.9, dark, { flags: k.F.PLAIN }); }
  }

  // ---- the forecourt: five broad steps between handrails, a ramp each side, low walls that hold the planting back from High Street
  const edge = [0.3, 6.9, 8.6, 10.4, 12.4, 14.6]; for (let i = 0; i < 5; i++) { const w = i ? 6.7 : 10, y = 0.17 - i * 0.15, z0 = i ? edge[i] : 0.9, m = i ? 1 : 3, c = i ? 5 : 7, d = (edge[i + 1] - z0) / m, l = w / c, g = 0.013;
    p.box(0, (edge[i] + edge[i + 1]) / 2, w, edge[i + 1] - edge[i], -1.5, y - 0.025, flag, { plain: true, roof: dim }); // one large slab beside another, their joints open
    for (let j = 0; j < m; j++) for (let e = -1; e < c; e++) { const o = (i + j) % 2 ? l / 2 : 0, x0 = Math.max(-w / 2, e * l + o - w / 2) + g, x1 = Math.min(w / 2, (e + 1) * l + o - w / 2) - g, a = z0 + j * d + (j ? g : 0), b = z0 + (j + 1) * d - (j < m - 1 ? g : 0); if (x1 - x0 > 0.1) n.face([[x0, y, a], [x1, y, a], [x1, y, b], [x0, y, b]], flag, { flags: k.F.ROOF | k.F.FLAT, out: [0, 1, 0] }); } }
  for (const t of [-1, 1]) { p.face([[t * 3.35, 0.17, 6.9], [t * 5.1, 0.17, 6.9], [t * 5.1, -0.58, 14.8], [t * 3.35, -0.58, 14.8]], flag, { flags: k.F.ROOF | k.F.FLAT, out: [0, 1, 0] }); p.face([[t * 3.35, 0.17, 6.9], [t * 3.35, -0.58, 14.8], [t * 3.35, -1.2, 14.8], [t * 3.35, -1.2, 6.9]], flag, { flags: k.F.PLAIN, out: [-t, 0, 0] }); }
  const rail = (fr, l, h = 0.92) => l.forEach((b, i) => { fr.box(b[0], b[2], 0.05, 0.05, b[1] - 0.2, b[1] + h, iron, plain); const a = l[i - 1]; if (!a) return; const L = Math.hypot(b[0] - a[0], b[2] - a[2]), ux = (b[2] - a[2]) / L * 0.03, uz = -(b[0] - a[0]) / L * 0.03; // posts and a handrail
    for (const q of [-1, 1]) fr.face([[a[0] + ux * q, a[1] + h, a[2] + uz * q], [b[0] + ux * q, b[1] + h, b[2] + uz * q], [b[0] + ux * q, b[1] + h + 0.06, b[2] + uz * q], [a[0] + ux * q, a[1] + h + 0.06, a[2] + uz * q]], iron, { out: [ux * q, 0, uz * q] });
    fr.face([[a[0] - ux, a[1] + h + 0.06, a[2] - uz], [b[0] - ux, b[1] + h + 0.06, b[2] - uz], [b[0] + ux, b[1] + h + 0.06, b[2] + uz], [a[0] + ux, a[1] + h + 0.06, a[2] + uz]], iron, { out: [0, 1, 0] }); });
  const low = (x0, z0, x1, z1, y = 0.36, w = 0.42) => { const L = Math.hypot(x1 - x0, z1 - z0), g = p.at((x0 + x1) / 2, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0) * 180 / Math.PI); g.box(0, 0, L, w, -1.6, y - 0.12, granite, open); g.near.box(0, 0, L + 0.08, w + 0.12, y - 0.12, y, dim, { plain: true, roof: dim }); };
  for (const t of [-1, 1]) {
    rail(n, [5.4, 6.8, 8.5, 10.3, 12.3, 14.5].map((z, i) => [t * 3.45, 0.17 - Math.max(0, i - 1) * 0.15, z])); rail(n, [3, 6.6, 9.2, 11.8, 14.2].map(z => [t * 4.98, 0.17 - Math.max(0, z - 6.9) * 0.095, z]), 0.88);
    low(t * 5.3, 1.1, t * 5.3, 14); p.box(t * 6, 14.5, 1.6, 1.15, -1.6, 0.42, granite, open); p.box(t * 6, 14.5, 1.76, 1.31, 0.42, 0.52, dark, plain); p.spire(rect(t * 6, 14.5, 1.76, 1.31), 0.52, 0.9, dark, { flags: k.F.TRIM });
    low(t * 6.8, 14.5, t * (t < 0 ? 44.4 : 15.6), 14.6); if (t > 0) low(15.6, 14.4, 36, 14);
  }
  n.box(6.15, 15.1, 0.5, 0.06, -0.18, 0.32, navy, plain); for (const [y, w, h] of [[0.235, 0.24, 0.025], [0.15, 0.36, 0.05], [0.065, 0.3, 0.05], [-0.04, 0.34, 0.02], [-0.09, 0.26, 0.02]]) n.face([[6.15 - w / 2, y, 15.155], [6.15 + w / 2, y, 15.155], [6.15 + w / 2, y + h, 15.155], [6.15 - w / 2, y + h, 15.155]], pier, { out: [0, 0, 1] }); // the library's blue sign

  // ---- the book tower. In its own frame z = 0 is 39 m behind the front; 27.5 m wide, 51 m deep, 39 m to the parapets
  k.home(-107, -98); const t = p.at(-0.6, -39.15), m = t.near, A = 13.75, I = 13.05, E = 5.2, pale = k.style('gothic', { ...base, wall: '#c9bb9d', trim: '#ded3bb', roof: '#a79f8d' });
  t.prism(rect(0, -20.05, I * 2, 48.3), -1.5, 36.3, pale, { plain: true }); t.parapet(rect(0, -20.05, I * 2, 48.3), 36.3, 0.9, pale, { th: 0.5 });
  const bars = (fr, xs, z, y, h, w = 0.7) => { for (const x of xs) fr.open(x, y, z, w, h, strip, { rise: w * 1.05, m: 0.15, proud: 0.07 }); }, three = [-1.43, 0, 1.43];
  const tower = (x, z, w, d, top, front, side) => { // a corner tower: three strips a face between slim piers that end as pinnacles through a pierced parapet
    t.box(x, z, w, d, -1.5, top - 1.1, pale, { plain: true }); t.parapet(rect(x, z, w, d), top - 1.1, 1.1, pale, { th: 0.5 });
    for (const [turn, D, on] of [[front, d / 2, 1], [side, w / 2, 0]]) { const s = t.at(x, z, turn); bars(s, three, D, 22.4, 12.1); bars(s, three, D, 17.7, 2.9); if (on && z > -20) bars(s, [x * front === 0 ? Math.sign(x) * 1.43 : 0], D, 12.6, 2.2);
      for (const q of [-2.15, -0.715, 0.715, 2.15]) { s.box(q, D + 0.12, 0.34, 0.24, 16.4, top + 0.1, pier, open); s.spire(rect(q, D + 0.12, 0.38, 0.28), top + 0.1, top + 0.9, pier, { flags: k.F.TRIM }); }
      for (const q of three) s.near.open(q, top - 1.35, D, 0.98, 0.95, slot, { m: 0.06, proud: 0.06 }); }
  };
  for (const q of [-1, 1]) { tower(q * 9.45, E - 5.6, 8.6, 11.2, 39.5, 0, q * 90); tower(q * 9.45, -40.4, 8.6, 10.8, 38.2, 180, q * 90); }
  const mid = Array.from({ length: 7 }, (_, i) => (i - 3) * 1.45), back = t.at(0, 0, 180); bars(t, mid, 4.1, 22.4, 11.4); bars(t, mid, 4.1, 17.7, 2.9); bars(back, mid, 44.2, 22.4, 12.1); bars(back, mid, 44.2, 17.7, 2.9); bars(back, mid, 44.2, 6.4, 9.4);
  for (let i = -3; i <= 4; i++) { t.box(i * 1.45 - 0.725, 4.2, 0.3, 0.2, 21, 37.3, pier, open); t.box(i * 1.45 - 0.725, -44.3, 0.3, 0.2, 5.5, 37.3, pier, open); }
  for (const q of [-1, 1]) { // the long sides: five bays of three
    const s = t.at(0, 0, q * 90); for (let i = 0; i < 5; i++) { const c = q * (9.3 + i * 5.6) ; bars(s, three.map(x => c + x), I, 19.6, 14.4); } for (let i = 0; i <= 5; i++) s.box(q * (6.5 + i * 5.6), I + 0.2, 1, 0.4, -1.5, 37.5, pale, plain);
    t.box(q * 9.3, -46.6, 8.2, 1.7, -1.5, 16.6, pale, plain); m.parapet(rect(q * 9.3, -46.6, 8.2, 1.7), 16.6, 0.8, pale, { th: 0.3 }); bars(back, three.map(x => q * 9.3 + x), 47.45, 8.6, 6.6); // the bastions on York Street
  }

  // ---- York Street, under the tower: a low front between two bastions, a small portal with bronze gates below a panel of tracery
  k.home(-164, -99); { const f = p.at(-0.6, -90.1, 180), v = f.near, G = 0.35; f.pave([[-3.6, 0.3], [3.6, 0.3], [3.6, 4.6], [-3.6, 4.6]], '#b9b1a2'); f.box(0, 0.1, 11.6, 0.6, -1.9, 6, granite, { plain: true, roof: lime }); topping(v, 0, 0.12, 11.6, 0.74, 6, 6.2); // G: the pavement
    for (const q of [-1, 1]) for (const x of [2.95, 4.12]) { v.open(q * x, G + 1.25, 0.4, 1.1, 1.9, tracery, { m: 0.12, proud: 0.05 }); v.box(q * x, 0.47, 1.1, 0.06, G + 2.2, G + 2.29, lime, plain); } // eight lights a side
    f.box(0, 0.75, 3.4, 0.7, -1.9, 6.5, lime, { plain: true, roof: lime, sides: i => i ? null : false }); f.arches([-1.7, 1.1], [1.7, 1.1], G - 0.4, 6.5, lime, { w: 2.5, spring: 1.95, rise: 1.45, depth: 0.1, back: false }); order(f, 0, G - 0.4, [1.25, G + 1.55, 1.45, 1], [1.05, G + 1.5, 1.25, 0.85], dim); order(f, 0, G - 0.4, [1.02, G + 1.48, 1.22, 0.85], [0.86, G + 1.4, 1, 0.5], deep);
    f.open(0, G - 0.3, 0.47, 1.76, 2.75, slot, { rise: 1, m: 0.03, proud: 0.03 }); v.box(0, 0.53, 0.05, 0.06, G - 0.1, G + 2.4, iron, plain); for (const y of [0.3, 0.9, 1.5]) v.box(0, 0.52, 1.7, 0.05, G + y, G + y + 0.05, iron, plain);
    v.box(0, 1.13, 2.36, 0.12, 4.3, 6.25, dim, { plain: true, roof: dim }); for (let i = 0; i < 7; i++) v.open((i - 3) * 0.32, 4.45, 1.19, 0.23, 1.6, niche, { rise: 0.22, m: 0.03, proud: 0.03 }); for (let i = 0; i < 8; i++) v.box((i - 3.5) * 0.32, 1.23, 0.06, 0.12, 4.2, 6.35, lime, plain);
    for (const q of [-1, 1]) { figure(v, q * 1.46, 1.26, 4.75, 1.2, dark); v.box(q * 1.46, 1.24, 0.34, 0.3, 4.5, 4.75, dim, plain); v.box(q * 1.46, 1.2, 0.2, 0.2, 1.6, 4.5, dim, plain); v.pinnacle(q * 1.46, 1.24, 5.98, 0.32, 0.9, dim); f.buttress(q * 2.05, 0.4, -1.9, 5.3, 0.62, 0.8, coursed, { steps: [[3.3, 0.8], [5.3, 0.5]] }); lantern(v, q * 5.35, G + 1.9, 0.54); }
    for (const [c, w] of [[9.45, 7.7], [-9.4, 7.5]]) { f.box(c, 0.65, w, 1.2, -1.9, 8.5, granite, { plain: true, roof: lime }); topping(v, c, 0.66, w + 0.12, 1.34, 8.5, 8.74); v.box(c, 1.28, w, 0.14, G + 0.75, G + 0.95, lime, { plain: true, roof: lime }); for (const q of [-1.08, 1.08]) f.open(c + q, G + 1, 1.25, 1.35, 4.1, tracery, { rise: 1.2, m: 0.2, proud: 0.1 });
      const x0 = c - Math.sign(c) * (w / 2 + 3.2), L = w + 3.2, x1 = Math.min(x0, x0 + Math.sign(c) * L), z = 2.7; for (const y of [0.12, 0.92]) v.box(x1 + L / 2, z, L, 0.05, G + y, G + y + 0.05, iron, plain); for (let i = 0; i <= 38; i++) v.box(x1 + i * L / 38, z, i % 9 ? 0.03 : 0.12, i % 9 ? 0.03 : 0.12, G - 0.4, G + (i % 9 ? 0.95 : 1.1), iron, open); } // iron railings before the areas
  }
  // ---- the Starr Reading Room to Trumbull's court: eight great windows of four lights between buttresses
  k.home(-126, -52); { const f = p.at(-27.55, -40.4, 270); f.box(0, 0.15, 40.6, 0.6, -1.5, 12.35, granite, { plain: true, roof: lime }); topping(f.near, 0, 0.15, 40.7, 0.76, 12.35, 12.6); f.near.box(0, 0.48, 40.6, 0.16, 2.3, 2.55, lime, { plain: true, roof: lime });
    for (let i = 0; i < 8; i++) f.open((i - 3.5) * 4.9, 2.95, 0.45, 3, 7.9, tracery, { rise: 2.6, m: 0.26, proud: 0.1 }); for (let i = 0; i <= 8; i++) f.buttress((i - 4) * 4.9, 0.45, -1.5, 11.4, 0.85, 1, coursed, { steps: [[5.5, 1], [11.4, 0.6]] }); }

  k.home(-107, -98);
  // the castle on its roof: the copper-crested house, stone blocks, and two turrets, a round-capped one and the tall one with the owl
  t.box(0, -19.6, 6.7, 25, 36.3, 39.9, pale, open); t.at(0, -19.6, 90).gable(0, 0, 25, 6.7, 39.9, 1.8, copper, { ov: 0.15, ends: pale }); t.box(0, -6.5, 5.4, 2.6, 36.3, 40.6, pale, open); t.loft(rect(0, -6.5, 5.6, 2.8), 40.6, rect(0, -6.5, 4.9, 2), 41.5, copper, { top: true });
  for (let i = -4; i <= 4; i++) m.box(i * 0.55, -5.55, 0.4, 0.08, 41.5, 42.05 + (i % 2 ? 0 : 0.15), copper, plain); for (const q of [-1, 1]) { t.box(q * 2.5, -5.5, 0.32, 0.32, 41.3, 42.4, copper, plain); t.spire(ngon(q * 2.5, -5.5, 0.26, 6), 42.4, 43.4, copper); }
  for (const [x, z, w, d, y] of [[8.3, -7.7, 8.2, 8.6, 41.2], [-6.1, -3.9, 5.8, 4.7, 41.2], [0, -31.1, 13.8, 5.4, 40.2], [-11.7, -33, 2.8, 6, 38.9]]) { t.box(x, z, w, d, 36.3, y - 0.5, pale, plain); t.parapet(rect(x, z, w, d), y - 0.5, 0.5, pale, { th: 0.35, crenel: 1.3, merlon: 0.45 }); }
  { const x = -4.1, z = -5, r = ngon(x, z, 1.35, 8); t.prism(r, 38, 45, pale, plain); m.band(r, 44.3, 0.4, 0.16, pale); for (let i = 0; i < 8; i++) m.at(x, z, i * 45).open(0, 44.4 - 3.2, 1.25, 0.34, 2.4, slot, { rise: 0.3, m: 0.06, proud: 0.05 }); t.spire(ngon(x, z, 1.4, 8), 45, 47.4, copper); m.box(x, z, 0.07, 0.07, 47.3, 49, iron, plain); }
  { const x = 5.4, z = -4.9, s = t.at(x, z); s.box(0, 0, 3.1, 3.1, 38, 43.4, pale, open); s.loft(rect(0, 0, 3.1, 3.1), 43.4, rect(0, 0, 2.5, 2.5), 43.9, pale, { flags: k.F.PLAIN }); s.box(0, 0, 2.5, 2.5, 43.9, 47.7, pale, plain);
    for (const a of [0, 90, 180, 270]) { const v = s.at(0, 0, a); for (const q of [-0.4, 0.4]) v.open(q, 44.3, 1.25, 0.56, 2.7, slot, { rise: 0.5, m: 0.1, proud: 0.06 }); for (const q of [-1, 1]) { v.box(q * 0.95, 1.45, 0.42, 0.5, 38, 45.4, pale, open); v.spire(rect(q * 0.95, 1.45, 0.46, 0.54), 45.4, 47, pale, { flags: k.F.TRIM }); v.near.pinnacle(q * 1.1, 1.1, 47.2, 0.36, 1.6, pale); } }
    s.spire(rect(0, 0, 2.3, 2.3), 47.7, 48.6, copper); s.box(0, 0, 0.1, 0.1, 48.4, 51.9, copper, plain); s.near.ball(0, 0, 49.7, 0.42, copper, { n: 8, m: 5 }); for (const a of [0, 90]) s.near.at(0, 0, a).box(0, 0, 1.5, 0.06, 50.55, 50.62, copper, plain); s.near.ball(0, 0, 51.9, 0.26, copper, { n: 6, m: 4 }); }
}
