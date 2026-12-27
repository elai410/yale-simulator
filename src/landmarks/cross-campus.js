// Cross Campus: the lawn before Sterling and what stands round it. Under the grass lies Bass Library; its two sunken courts, which
// the scan caught as pits, get their terrace, parapets and railings back, with the broad steps between them. Then the slate-roofed
// garden houses, the college walls and gates, the ways down to Bass, and Maya Lin's Women's Table. Plan and heights are off the
// 2023 laser scan and OpenStreetMap, the fronts off photographs. Everything is drawn in one frame: x across the lawn (0 = Sterling's
// portal, + north), z down the lawn from the portal, y = 0 the lawn's own zero.
import { chamfer, ngon, offset, rect } from '../landmark-kit.js';

export const name = 'Cross Campus';
export const replaces = ['w347416244', 'w364538449', 'w802073116']; // the two ways down to Bass and the south garden house
const GRANITE = '#b39d7c', LIME = '#d9cdb3';

export function build(k) {
  const RAD = Math.PI / 180, { PLAIN, TRIM } = k.F, plain = { plain: true }, open = { plain: true, top: false }, SIDES = [-1, 1];
  const base = { wall: GRANITE, trim: LIME, glass: '#3f4856', roof: '#a2957c', base: null, crenel: 0, win: { type: 'none' } }, flat = c => k.style('gothic', { ...base, wall: c, trim: c, roof: c, mat: 'plain', roofMat: 'plain' });
  const rubble = k.style('gothic', base), lime = k.style('gothic', { ...base, wall: '#cfc2a6', mat: 'ashlar', roof: '#cfc2a6' }), cope = flat('#a99d86'), blue = k.style('gothic', { ...base, wall: '#aaa89f', trim: '#b9b5a8', roof: '#b9b5a8', mat: 'ashlar' });
  const flag = flat('#cbc3b2'), slate = k.style('gothic', { ...base, roof: '#7c8385' }), lead = k.style('gothic', { ...base, wall: '#8594a0', roof: '#98a5ae', trim: '#8594a0', roofMat: 'metal' }), iron = flat('#3b3a38'), hedge = flat('#688f54'), dark = flat('#383d3b');
  const lights = k.style('gothic', { ...base, wall: '#b9b4a6', mat: 'ashlar', floorH: 3.3, win: { type: 'curtain_wall', w: 2, h: 2, sp: 2.2, sill: 0.5 } }), door = k.style('gothic', { ...base, wall: '#cfc2a6', doorCol: '#5b4a35', win: { type: 'door' } }), glass = k.style('gothic', { ...base, wall: '#4a4238', glass: '#4b5a68', win: { type: 'curtain_wall' } });
  const top = flat('#809a92'), side = flat('#5d5f4c'), bloom = flat('#a0708f'), lush = flat('#93a457'), violet = flat('#6d6a8b'), leaf = flat('#5a7f48'), wood = flat('#94704f');

  k.home(-45, -20); const L = k.at(-84.9, -56.11, 60.81, 0), n = L.near, T = 1.07; // T: the terrace, level with the plaza and clear of the drawn ground
  const bx = (f, t, a, b, z0, z1, y0, y1, s, o = plain) => f.box(t * (a + b) / 2, (z0 + z1) / 2, b - a, z1 - z0, y0, y1, s, o); // a box a..b from the axis on side t
  const line = (f, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1]; return [f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(dz, dx) / RAD), Math.hypot(dx, dz)]; }; // a frame along a line, and its length
  const wall = (pts, y1, { th = 0.5, s = rubble, y0 = -1.5 } = {}) => pts.slice(1).forEach((b, i) => { // a garden wall under a weathered coping
    const [f, l] = line(L, pts[i], b), c = th + 0.14; f.box(0, 0, l + th, th, y0, y1 - 0.2, s, plain); f.near.box(0, 0, l + c, c, y1 - 0.21, y1 - 0.09, cope, open); f.near.cap(rect(0, 0, l + c, c), y1 - 0.21, cope, { up: false }); f.near.loft(rect(0, 0, l + c, c), y1 - 0.09, rect(0, 0, l + c, th * 0.5), y1, cope, { flags: PLAIN, top: true });
  });
  const fence = (a, b, y, h = 1.05, gap = 0.2) => { const [f, l] = line(n, a, b), m = Math.round(l / gap); f.box(0, 0, l, 0.05, y + h - 0.05, y + h, iron, plain); f.box(0, 0, l, 0.03, y + 0.1, y + 0.14, iron, plain); for (let i = 0; i <= m; i++) { const p = i % 10 ? 0.024 : 0.05; f.box(-l / 2 + i * l / m, 0, p, p, y, y + h - 0.02, iron, open); } };
  const rail = (l, h = 0.92) => l.forEach((b, i) => { n.box(b[0], b[2], 0.05, 0.05, b[1] - 0.3, b[1] + h, iron, plain); const a = l[i - 1]; if (a) for (const q of [-0.03, 0.03]) for (const [u, v] of [[[q, 0], [q, 0.05]], [[-q, 0.05], [q, 0.05]]]) n.face([[a[0] + u[0], a[1] + h + u[1], a[2]], [b[0] + u[0], b[1] + h + u[1], b[2]], [b[0] + v[0], b[1] + h + v[1], b[2]], [a[0] + v[0], a[1] + h + v[1], a[2]]], iron, { out: u[1] ? [0, 1, 0] : [q, 0, 0] }); }); // posts and a handrail
  const mound = (f, x, z, w, d, y0, y1, s = hedge) => { const c = Math.min(w, d) * 0.22; f.loft(chamfer(x, z, w, d, c), y0, chamfer(x, z, w * 0.98, d * 0.98, c), y0 + (y1 - y0) * 0.6, s, { flags: PLAIN }); f.loft(chamfer(x, z, w * 0.98, d * 0.98, c), y0 + (y1 - y0) * 0.6, chamfer(x, z, w - c * 1.3, d - c * 1.3, c), y1, s, { flags: PLAIN, top: true }); }; // clipped planting
  const pot = (x, z, y) => { // a tub of flowers
    n.lathe(x, z, [[0.3, y - 0.3], [0.33, y + 0.1], [0.46, y + 0.56], [0.51, y + 0.56], [0.51, y + 0.63], [0.4, y + 0.63]], dark, { n: 12 }); n.lathe(x, z, [[0.38, y + 0.6], [0.6, y + 0.52], [0.64, y + 0.68], [0.52, y + 0.92], [0.26, y + 1.07], [0, y + 1.11]], lush, { n: 11, soft: true });
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.6 * Math.sqrt((i + 0.4) / 16); n.ball(x + Math.cos(a) * r, z + Math.sin(a) * r, y + 1.13 - r * r * 1.15, 0.085, i % 3 ? bloom : lime, { n: 5, m: 2 }); }
  };
  const bed = (x0, x1, z0, z1, y, d = 1.6, y1 = y) => { // ground cover: a soft lumpy cushion, its skirts down in the earth (y at z0, y1 at z1)
    const a = Math.max(2, Math.round((x1 - x0) / 0.55)), c = Math.max(2, Math.round((z1 - z0) / 0.55)), lim = (i, m) => Math.min(Math.max(i - 1, 0), m) / m, lump = (x, z) => 0.07 * Math.sin(x * 2.3 + z * 1.1) + 0.06 * Math.sin(z * 2.9 - x * 1.7);
    n.sheet(Array.from({ length: c + 3 }, (_, i) => Array.from({ length: a + 3 }, (_, j) => { const rim = !i || !j || i > c + 1 || j > a + 1, q = i < 2 || j < 2 || i > c || j > a, x = x0 + (x1 - x0) * lim(j, a) + (j ? j > a + 1 ? 0.12 : 0 : -0.12), z = z0 + (z1 - z0) * lim(i, c) + (i ? i > c + 1 ? 0.12 : 0 : -0.12); const h = y + (y1 - y) * (z - z0) / (z1 - z0); return [x, rim ? h - d : h + lump(x, z) - (q ? 0.14 : 0), z]; })), hedge, { flags: PLAIN | k.F.ROUND });
  };
  const bush = (x, z, r, y0, h) => [[-0.45, 0.2, 0.62, 0.36], [0.42, 0.3, 0.6, 0.33], [0.1, -0.45, 0.6, 0.4], [-0.05, 0.12, 0.62, 0.64]].forEach(([u, v, q, c]) => n.lathe(x + u * r, z + v * r, [-50, -8, 28, 60, 90].map(a => [a > 89 ? 0 : Math.cos(a * RAD) * q * r, y0 + h * (c + Math.sin(a * RAD) * 0.36)]), leaf, { n: 8, soft: true })); // a shrub of leafy balls, r wide and h high
  const lid = (x0, x1, z0, z1, y, s = flag) => { const r = rect((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0); L.loft(offset(r, 0.7), y - 0.32, r, y, s, { flags: PLAIN, top: true }); }; // paving over a hollow of the scan, its edges dipping under the ground

  // ---- the terrace: steps in the middle, a ramp either side of them, planters, and the two courts behind their broad parapets
  L.face([[-21.5, 0.52, 49.4], [21.5, 0.52, 49.4], [21.5, 0.02, 54.4], [-21.5, 0.02, 54.4]], flag, { out: [0, 1, 0] }); // the walk at its foot, down to the ground
  L.cap(rect(0, 39.5, 10.4, 6.4), T, flag); L.face([[-21.5, T, 36.3], [21.5, T, 36.3], [21.5, 0.3, 36.3], [-21.5, 0.3, 36.3]], flag, { out: [0, 0, -1] });
  for (let i = 0; i < 5; i++) { const z = 50.7 - i * 2, y = T - (4 - i) * 0.12; L.box(0, z - 1.02, 6.8, 2.04, y - 0.3, y, flag, { plain: true, top: i < 4, sides: s => s === 2 ? false : null }); n.box(0, z + 0.015, 6.8, 0.05, y - 0.05, y + 0.012, lime, plain); }
  for (const t of SIDES) {
    const ring = (a, b, z0, z1) => rect(t * (a + b) / 2, (z0 + z1) / 2, b - a, z1 - z0), P = (x, y, z) => [t * x, y, z];
    for (const r of [ring(5.2, 21.5, 36.3, 41.2), ring(5.2, 9, 41.2, 47.8), ring(15.8, 21.5, 41.2, 48.7)]) L.cap(r, T, flag);
    // ramp, with a curb between it and the steps
    L.face([P(3.62, 0.48, 50.9), P(5.25, 0.48, 50.9), P(5.25, T, 42.7), P(3.62, T, 42.7)], flag, { out: [0, 1, 0] }); L.face([P(5.25, 0.48, 50.9), P(5.25, T, 42.7), P(5.25, -0.6, 42.7), P(5.25, -0.2, 50.9)], flag, { out: [t, 0, 0] }); L.face([P(3.62, 0.48, 50.9), P(5.25, 0.48, 50.9), P(5.25, 0, 50.9), P(3.62, 0, 50.9)], flag, { out: [0, 0, 1] });
    for (const [x, o] of [[3.4, -t], [3.66, t]]) L.face([P(x, 0.62, 50.95), P(x, T + 0.14, 42.6), P(x, 0, 42.6), P(x, 0, 50.95)], lime, { out: [o, 0, 0] }); L.face([P(3.4, 0.62, 50.95), P(3.66, 0.62, 50.95), P(3.66, T + 0.14, 42.6), P(3.4, T + 0.14, 42.6)], lime, { out: [0, 1, 0] }); L.face([P(3.4, 0.62, 50.95), P(3.66, 0.62, 50.95), P(3.66, 0, 50.95), P(3.4, 0, 50.95)], lime, { out: [0, 0, 1] });
    for (const x of [3.53, 5.35]) rail([50.8, 48.8, 46.8, 44.8, 42.8].map((z, i) => P(x, 0.52 + i * 0.145, z)));
    // planter, with a tub of flowers before it
    bx(L, t, 5.3, 8.8, 43.6, 49.5, -0.6, 1.3, rubble); bx(n, t, 5.24, 8.86, 43.54, 49.56, 1.29, 1.42, lime, { plain: true, roof: lime }); mound(n, t * 7.05, 46.55, 2.9, 5.3, 1.4, 1.95); pot(t * 7, 50.3, 0.44); pot(t * 8.7, 16, 1.03);
    bed(...(t < 0 ? [-8.15, -5.6] : [5.6, 8.15]), 1.3, 13.6, 1.86, 1.5, 1.22); for (const [x, z, r, h] of t < 0 ? [[7, 4.6, 1.5, 3.7], [6.9, 8.6, 1.25, 2.4]] : [[7, 4.4, 1.5, 3.5], [7, 8, 1.4, 2.9], [14.7, 12.2, 1.35, 2.5]]) bush(t * x, z, r, 1.45, h); // shrubs beside the library's door
    // the court: broad parapet and stone bench on the lawn, railings on the other sides, glass down below
    bx(L, t, 8.8, 18.5, 47.8, 49.5, -0.6, 1.3, blue, { plain: true, sides: i => i === 2 ? false : null }); bx(L, t, 8.74, 18.56, 47.8, 49.58, 1.3, 1.44, lime, { plain: true, roof: lime }); L.face([P(8.8, T, 47.8), P(18.5, T, 47.8), P(18.5, 1.3, 47.8), P(8.8, 1.3, 47.8)], blue, { flags: PLAIN, out: [0, 0, -1] }); bx(L, t, 9.1, 18.2, 49.5, 50, -0.6, 0.72, blue);
    const q = ring(9, 15.8, 41.2, 47.8), Q = -1.95; for (let i = 0; i < 4; i++) L.wall(q[(i + 1) % 4], q[i], Q, T, lights, {}); // its walls look inwards
    L.cap(q, Q, blue); for (const [x, z, a] of t < 0 ? [[-11.6, 47.3, 180], [-15.25, 44, 90]] : [[13.1, 47.3, 180], [12.6, 41.7, 0], [9.5, 44.6, 90]]) { const s = n.at(x, z, a, Q); s.box(0, 0, 1.8, 0.44, 0.38, 0.45, wood, plain); s.box(0, -0.22, 1.8, 0.06, 0.6, 0.94, wood, plain); for (const u of SIDES) s.box(u * 0.75, -0.04, 0.08, 0.4, 0, 0.9, iron, plain); } // the readers' benches
    bx(n, t, 9, 15.8, 41.02, 41.24, T - 0.3, T + 0.12, lime); for (const [a, b] of [[8.82, 9.04], [15.76, 15.98]]) bx(n, t, a, b, 41.02, 47.8, T - 0.3, T + 0.12, lime); // a hand proud of the glass
    fence(P(8.9, 0, 41.1).filter((_, i) => i !== 1), [t * 15.9, 41.1], T + 0.12, 0.98); for (const x of [8.9, 15.9]) fence([t * x, 41.1], [t * x, 47.7], T + 0.12, 0.98);
    bx(n, t, 7.4, 16.6, 38.7, 38.9, T - 0.1, T + 0.16, lime); for (let i = 0; i < 8; i++) mound(n, t * (8.1 + i * 1.1), 39.6, 1.16, 1.1, T, T + 0.62 + (i * 7 % 3) * 0.05); // box bushes
    wall([[t * 18.7, 48.7], [t * 21.6, 48.7]], 1.42, { th: 0.4 });

    // the garden house on the corner of the terrace: rubble, a moulded coping, a smooth stone band, a slate roof with two stone balls
    const [hx, hz, hw, hd] = t < 0 ? [-20.15, 38.05, 3.75, 4.9] : [19.2, 37.6, 4.35, 5];
    L.box(hx, hz, hw, hd, -1.5, 3.9, rubble, open); n.band(rect(hx, hz, hw, hd), 2.95, 0.16, 0.12, cope, { slope: 0.1 }); L.band(rect(hx, hz, hw, hd), 3.78, 0.3, 0.05, lime); for (const u of SIDES) for (const v of SIDES) n.box(hx + u * (hw / 2 - 0.2), hz + v * (hd / 2 - 0.2), 0.46, 0.46, 3.1, 3.8, lime, open);
    L.at(hx, hz, 90).gable(0, 0, hd, hw, 4.12, 1.95, slate, { ov: 0.16, hip: hd / 2 - 0.55 }); for (const v of SIDES) n.ball(hx, hz + v * 0.45, 6.2, 0.15, cope, { n: 8 }); n.box(hx, hz, 0.22, 1.1, 6, 6.12, cope, plain);
    // walls: from the house to High Street and along it, and from the gate down the side of the lawn to the college
    if (t < 0) { wall([[-18.66, 35.4], [-18.66, 27.2], [-31, 27.4]], 3.05); wall([[-31, 27.4], [-47, 27.7]], 2.1); } else { wall([[17.42, 35], [17.42, 33.7]], 3.05); wall([[17.42, 31.5], [17.3, 26.9], [30.5, 26.5]], 3.05); }
    wall([[t * 21.7, 40.4], [t * 21.7, 48.6]], 3.05); wall([[t * 21.7, 52.4], [t * 21.7, 74.6], [t * 24.8, 74.6]], 3.05);
    // the gate: two stone piers with balls on moulded caps, and iron leaves standing open
    for (const z of [48.95, 52.05]) { const r = (w = 0.95) => rect(t * 21.7, z, w, w); L.prism(r(), -1.5, 3.95, lime, open); n.band(r(), 0.4, 0.8, 0.07, lime, { slope: 0.07 }); L.band(r(), 3.75, 0.24, 0.14, cope, { slope: 0.04 }); L.loft(r(1.2), 3.98, r(0.34), 4.55, cope, { flags: PLAIN, top: true }); n.ball(t * 21.7, z, 4.82, 0.31, cope); }
    for (const z of [49.5, 51.5]) fence([t * 21.95, z], [t * 23, z], t < 0 ? 0.9 : 0.75, 2.35, 0.15);
  }

  // ---- High Street before the library and the plaza above the lawn are one floor of large stone slabs, laid in courses
  { const Y = x => 1.06 - x * 0.003, /* above the old kerbs that the map still draws here */ joint = 0.013, edge = z => z < 26.5 ? [-17, 17] : [-13.7, 13.6], r = [[-17, 14.76], [-17, 26.5], [-13.7, 26.5], [-13.7, 36.2], [13.6, 36.2], [13.6, 26.5], [17, 26.5], [17, 14.76]], o = offset(r, 0.8), m = 18, d = (36.2 - 14.76) / m;
    for (const [a, b, z0, z1] of [[-17, 17, 14.76, 26.5], [-13.7, 13.6, 26.5, 36.2]]) n.face([[a, Y(a) - 0.05, z0], [b, Y(b) - 0.05, z0], [b, Y(b) - 0.05, z1], [a, Y(a) - 0.05, z1]], cope, { out: [0, 1, 0] }); // what shows in the joints
    r.forEach((a, i) => { const j = (i + 1) % r.length, b = r[j], A = o[i], D = o[j]; n.face([[a[0], Y(a[0]) - 0.01, a[1]], [b[0], Y(b[0]) - 0.01, b[1]], [D[0], Y(D[0]) - 0.36, D[1]], [A[0], Y(A[0]) - 0.36, A[1]]], flag, { out: [A[0] - a[0], 0.5, A[1] - a[1]] }); });
    for (let j = 0; j < m; j++) { const z0 = 14.76 + j * d, [a, b] = edge(z0 + d * 0.6), l = 2.5; for (let x = Math.floor(a / l) * l - (j % 2) * l / 2; x < b; x += l) { const x0 = Math.max(a, x) + joint, x1 = Math.min(b, x + l) - joint; if (x1 - x0 > 0.15) n.face([[x0, Y(x0), z0 + joint], [x1, Y(x1), z0 + joint], [x1, Y(x1), z0 + d - joint], [x0, Y(x0), z0 + d - joint]], flag, { out: [0, 1, 0] }); } }
  }

  // ---- the walk from Noah Porter Gate on Elm Street over the lawn to Wall Street: grey stone slabs (photographs of July 2023); its edges are the survey's
  { const RING = [[-34, 59.3], [-33.4, 57.6], [-9.2, 14], [-3.2, 2.9], [-3.3, 2.8], [29, -56.1], [25.7, -57.9], [21.7, -50.8], [22, -50.7], [13.6, -36.1], [-8.1, 4.1], [-15.3, 17.1], [-15.2, 17.2], [-36.3, 55.4], [-41.2, 65], [-37.8, 66.8]];
    const g = k.at(0, 0, 61.3), c = Math.cos(61.3 * RAD), s = Math.sin(61.3 * RAD); g.pave(RING.map(([x, z]) => [x * c - z * s, x * s + z * c]), '#a3aaab', 'slabs'); }

  // ---- the Women's Table (Maya Lin, 1993): an ellipse of green granite, water welling up off its middle and slipping over the edge
  const w = L.at(-10, 29.7, 0, 1.13), W = w.near, ell = (a, b, m = 32) => Array.from({ length: m }, (_, i) => [Math.cos(i / m * 2 * Math.PI) * a, Math.sin(i / m * 2 * Math.PI) * b]), belt = (f, r0, y0, r1, y1, s) => f.sheet([[...r0, r0[0]].map(p => [p[0], y0, p[1]]), [...r1, r1[0]].map(p => [p[0], y1, p[1]])], s, { flags: PLAIN | k.F.ROUND, out: [0, 0, 0] });
  w.cap(ell(2.95, 2.2), 0, blue); W.band(ell(2.95, 2.2), -0.3, 0.3, 0.01, blue); W.cap(ell(2.42, 1.68), 0.03, dark);
  for (const [a, b, y0, c, d, y1, s] of [[1.7, 1.05, 0, 1.75, 1.08, 0.3, dark], [1.98, 1.26, 0.27, 2.29, 1.53, 0.9, side]]) w.loft(ell(a, b), y0, ell(c, d), y1, s, { flags: PLAIN }); w.cap(ell(1.98, 1.26), 0.27, dark, { up: false }); w.cap(ell(2.29, 1.53), 0.9, top);
  W.box(1.75, 1.75, 0.95, 0.5, -0.3, 0.74, dark, plain);
  W.cap(ngon(-0.5, -0.35, 0.2, 12), 0.912, dark); W.cap(ngon(-0.5, -0.35, 0.1, 10), 0.93, blue);
  for (let i = 0; i < 96; i++) { // the number of women at Yale, year by year: noughts round the spring, then longer and longer numbers
    const a = i * 0.17 + 14 / (i + 14), r = 0.3 + i * 0.0085, x = -0.5 + Math.cos(a) * r * 1.45, z = -0.35 + Math.sin(a) * r, m = 0.022 + Math.min(i, 60) * 0.0006, f = W.at(x, z, -Math.atan2(Math.cos(a), -Math.sin(a) * 1.45) / RAD); if (Math.hypot(x / 2.29, z / 1.53) < 0.95) f.face([[-m, 0.913, -0.035], [m, 0.913, -0.035], [m, 0.913, 0.035], [-m, 0.913, 0.035]], side, { out: [0, 1, 0] });
  }

  // ---- Bass Library, the north pavilion (2007): stone walls, a blind arch and an open book over it at the lawn, a low lead roof
  k.home(5, -33); const b = L.at(18.5, 93.75, 270, -0.1), B = b.near, hw = 1.85, hd = 9.5; // +z to the lawn's middle, +x to College Street
  b.box(0, -hd / 2 - 0.1, hw * 2, hd - 0.2, -1.4, 4, rubble, { plain: true, sides: i => i ? null : false }); b.arches([-hw, 0], [hw, 0], 0, 4.05, lime, { w: 1.95, spring: 2.35, rise: 0.62, depth: 0.42, back: false }); b.box(0, -0.38, 2.2, 0.1, -1.4, 3.2, rubble, open);
  { const r = Array.from({ length: 13 }, (_, i) => { const x = (i / 6 - 1) * 1.1; return [x, 2.5 + 0.7 * (0.82 * Math.sqrt(Math.max(0, 1 - (x / 1.12) ** 2)) + 0.18 * (1 - Math.abs(x) / 1.12))]; }); for (let i = 0; i < 12; i++) { const [p, q] = [r[i], r[i + 1]]; B.face([[p[0], p[1], 0.14], [q[0], q[1], 0.14], [q[0], q[1] + 0.13, 0.14], [p[0], p[1] + 0.13, 0.14]], lime, { out: [0, 0, 1] }); B.face([[p[0], p[1] + 0.13, 0.14], [q[0], q[1] + 0.13, 0.14], [q[0], q[1] + 0.17, 0], [p[0], p[1] + 0.17, 0]], cope, { out: [0, 1, 0.2] }); B.face([[p[0], p[1], 0.14], [q[0], q[1], 0.14], [q[0], q[1], 0], [p[0], p[1], 0]], lime, { out: [0, -1, 0] }); } } // the hood over the arch
  for (const t of SIDES) {
    b.box(t * 1.5, 0.06, 0.8, 0.26, -1.4, 2.35, lime, plain); b.box(t * 1.72, -0.55, 0.42, 1.1, -1.4, 2.35, lime, plain); B.box(t * 1.5, 0.12, 0.88, 0.26, -1.4, 0.56, lime, plain); B.face([[t * 1.1, 2.35, 0.19], [t * 1.9, 2.35, 0.19], [t * 1.9, 2.6, 0.02], [t * 1.1, 2.6, 0.02]], lime, { flags: TRIM, out: [0, 1, 1] }); b.box(t * 1.5, -0.1, 0.72, 0.24, 2.3, 4.25, lime, plain); // the corner piers, stepping back
    b.at(t * 1.93, -0.6, t * 90).buttress(0, 0, -1.4, 2.95, 0.95, 0.3, lime, { steps: [[2.95, 0.3]] }); B.box(t * 1.5, 0.06, 0.12, 0.1, 2.62, 4.4, lime, plain); [2.98, 3.4, 3.82].forEach((y, i) => B.box(t * 1.5, 0.09, 0.36 - i * 0.05, 0.12, y, y + 0.12, lime, plain)); B.ball(t * 1.5, 0.04, 4.46, 0.13, lime, { n: 7, m: 4 }); B.box(t * 0.82, 0.01, 0.46, 0.08, 3.5, 3.84, cope, plain); // crocketed pinnacles, two leafy panels
  }
  B.band(rect(0, -hd / 2, hw * 2, hd), 3.92, 0.16, 0.07, lime, { slope: 0.02 }); b.parapet(rect(0, -hd / 2, hw * 2, hd), 3.98, 0.3, lime, { th: 0.3 });
  b.box(0, 0.04, 1.05, 0.3, 3.26, 4.62, lime, plain); B.box(0, 0.06, 1.17, 0.36, 4.56, 4.68, cope, plain); B.ball(0, 0.1, 4.8, 0.13, lime, { n: 7, m: 4 }); B.box(0, 0.2, 0.76, 0.04, 3.44, 4.24, violet, plain); for (const t of SIDES) B.face([[t * 0.012, 3.55, 0.235], [t * 0.3, 3.52, 0.25], [t * 0.3, 4.15, 0.25], [t * 0.012, 4.1, 0.235]], lime, { out: [0, 0, 1] }); // the open book
  b.at(0, -hd / 2, 90).gable(0, 0, hd - 0.8, hw * 2 - 0.8, 4.3, 0.85, lead, { ov: 0.05, hip: 1.6 }); for (const z of [-0.45, 0.45 - hd]) for (const t of SIDES) B.pinnacle(t * 1.4, z, 4.25, 0.14, 0.95, lead); for (const z of [-2, 2 - hd]) { B.pinnacle(0, z, 5.05, 0.16, 1.05, lead); for (const y of [5.42, 5.6]) B.box(0, z, 0.26, 0.05, y, y + 0.06, lead, plain); }
  B.open(hw, 1.7, -4.3, 0.5, 1.1, door, { turn: 90, rise: 0.3, m: 0.14, proud: 0.1 }); b.box(hw + 0.42, -6.7, 0.16, 1.05, -1.4, 2.75, glass, plain); B.open(hw + 0.5, 0.42, -6.7, 0.85, 2.15, glass, { turn: 90, m: 0.04, proud: 0.03 }); // a niche and the notice case, on the side to College Street
  for (const z of [-2.5, -4.6, -6.7]) B.open(-hw, 1.3, z, 0.8, 1.6, glass, { turn: 270, rise: 0.4, m: 0.16, proud: 0.1 });
  { const e = b.at(0, -hd, 180); e.box(0, 0.1, 2.7, 0.3, -1.4, 3.2, lime, plain); e.open(0, 0.02, 0.25, 1.9, 2.5, glass, { rise: 0.45, m: 0.14, proud: 0.1 }); } // the way in
  // its low planted roof between it and the college, and the beds and paving round it
  wall([[21.95, 85], [21.95, 91.7]], 0.95); wall([[26.7, 85], [26.7, 91.7]], 1.35); bed(22.25, 26.4, 84.8, 91.8, 1, 1.9); bed(17.6, 21.65, 84.1, 91.75, 0.16, 2.8); bed(17.3, 18.3, 91.7, 95.9, 0.2, 0.9); bed(19, 24.4, 95.7, 96.95, 0.5, 1.2); lid(27.1, 31.3, 85.4, 97, 0);

  // ---- the south stair: a flight down beside a low planted block, between coped walls
  k.home(-17, 8); const c = [-21.1, 90.55]; L.box(c[0], c[1], 5, 5, -1.5, 1.02, rubble, open); n.box(c[0], c[1], 5.14, 5.14, 1, 1.16, cope, { plain: true, roof: cope }); mound(n, c[0], c[1], 4.3, 4.3, 1.14, 1.52);
  wall([[-25.75, 93], [-25.75, 87.9], [-23.6, 87.9]], 0.98, { th: 0.4 }); for (let i = 0; i < 7; i++) L.box(-24.6, 93 - i * 0.42, 2, 0.44, -1.5, 0.02 - i * 0.15, flag, plain); L.cap(rect(-24.6, 89.1, 2, 2.2), -1, flag); L.open(-23.6, -0.98, 89, 1.2, 1.9, glass, { turn: 270, m: 0.1, proud: 0.05 });
  rail([[-23.85, 0.05, 93.1], [-23.85, -0.88, 90.4]]); rail([[-25.35, 0.05, 93.1], [-25.35, -0.88, 90.4]]); bed(-28.6, -26, 85.6, 92.6, 0.12, 1.6); bed(-26, -18.4, 85.2, 87.65, 0.12, 2); mound(n, -17.9, 90.45, 1.35, 5.1, -1.6, 0.52);
  L.pave([[-27, 92.2], [-25.8, 92.2], [-25.8, 92.9], [-23.4, 92.9], [-23.4, 96.33], [-27, 96.33]], '#cdc6b8'); // from its head to the walk beside it and the wide path before it, as on the aerial photograph
}
