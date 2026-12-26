// Grove Street Cemetery, the New Haven Burial Ground (1797). The Egyptian Revival gate (Henry Austin, 1845) is built from the measured
// drawings of 1964: two battered brownstone pylons 14.6 m across, two lotus-bud columns between them, square piers behind, and one
// deep cavetto cornice over all. Behind it the little brick chapel, the iron fence on Grove Street, the stone wall on the other three
// sides, and the family plots in rows along the avenues, every stone where the laser saw one.
import { headAt, ngon, offset, rect } from '../landmark-kit.js';
import { CURBS, EDGES, HEDGES, STONES } from './cemetery-scan.js';

export const name = 'Grove Street Cemetery', replaces = ['w364699771', 'w363474084'];

// "THE DEAD SHALL BE RAISED.": strokes of the squarish letters on a 4 x 4 grid, each pair of digits a point
const FONT = { T: '0444 2024', H: '0004 4044 0242', E: '40000444 0232', D: '003041430444 0004', A: '00044440 0242', S: '004042020444', L: '040040', B: '00044442 024240 0040', R: '00044442 0242 2240', I: '2024', '.': '2021' };
// profiles as [how far out, height]: rings of the plan lofted into one another
const mould = (f, ring, prof, s, o) => prof.slice(1).forEach(([d, y], i) => f.loft(offset(ring, prof[i][0]), prof[i][1], offset(ring, d), y, s, o));
const star = (x, z, r, q, n) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, R = i % 2 ? q : r; return [x + Math.sin(a) * R, z + Math.cos(a) * R]; }); // a reeded or fluted shaft
const NONE = { type: 'none' }, plainRow = (k, o) => k.style('brownstone', { mat: 'plain', win: NONE, base: null, door: 0, ...o });

function gate(k) {
  k.home(27, -221); const f = k.at(27.26, -220.73, -29.93, 2), P = k.F.PLAIN; // +z looks down High Street
  const wall = plainRow(k, { wall: '#8d6b5b', mat: 'granite', trim: '#6d5145', roof: '#9d7b6a' }), stone = plainRow(k, { wall: '#98776a', trim: '#7a5b4c', roof: '#98776a' }), dark = plainRow(k, { wall: '#54433b', trim: '#4f3f38', roof: '#5d5550' }), flat = { plain: true };

  for (const t of [-1, 1]) { // the pylons: upright inside the gateway, leaning back on the other three sides, with a roll up each outer corner
    f.box(t * 5.88, 0, 2.9, 5.49, -1.5, 0.34, stone, flat);
    const ring = (x, z) => [[t * 4.47, z], [t * x, z], [t * x, -z], [t * 4.47, -z]]; f.loft(ring(7.2, 2.61), 0.3, ring(6.7, 2.12), 6.4, wall, { flags: P });
    for (const z of [-1, 1]) f.loft(ngon(t * 7.2, z * 2.61, 0.12, 6), 0.3, ngon(t * 6.7, z * 2.12, 0.12, 6), 6.4, stone, { flags: P });
    f.near.open(t * 4.47, 0.35, 0.1, 1.25, 2.65, k.style('brownstone', { trim: '#80604f', doorCol: '#3a3632', win: { type: 'door', w: 1.2, h: 2.6 } }), { turn: -90 * t, m: 0.12, proud: 0.06 });
    // the lotus column: a drum narrowing to its foot, bundled reeds, bands, and a closed bud under a square block
    const x = t * 2.29, z = 1.555, cyl = (prof, n = 14) => f.lathe(x, z, prof, stone, { n }), reeds = (r0, y0, r1, y1, q, n = 12) => f.loft(star(x, z, r0, r0 * q, n), y0, star(x, z, r1, r1 * q, n), y1, stone, { flags: P });
    f.box(x, z, 0.99, 0.99, -1.5, 0.34, stone, flat); cyl([[0.42, 0.34], [0.47, 0.8], [0.505, 1.24], [0.54, 1.25], [0.54, 1.38], [0.4, 1.38]]); reeds(0.525, 1.38, 0.485, 2.34, 0.88);
    cyl([[0.4, 2.33], [0.48, 2.33], [0.47, 2.68], [0.4, 2.68]]); reeds(0.485, 2.68, 0.47, 3.22, 0.76); cyl([[0.3, 3.19], [0.462, 3.2], [0.462, 3.26], [0.3, 3.27]]); reeds(0.455, 3.22, 0.445, 3.72, 0.93, 16);
    cyl([[0.4, 3.7], [0.455, 3.72], [0.455, 4.1], [0.42, 4.14], [0.5, 4.24], [0.585, 4.4], [0.61, 4.54], [0.4, 4.55]]); reeds(0.575, 4.54, 0.47, 5.26, 0.86);
    f.box(x, z, 1.02, 1.02, 5.24, 5.7, stone, flat); f.cap(rect(x, z, 1.02, 1.02), 5.24, stone, { flags: P, up: false });
    f.box(x, -1.6, 0.94, 0.94, -1.5, 5.7, wall, flat); f.box(x, -1.6, 1.02, 1.02, -1.5, 0.34, stone, flat); f.box(x, -1.6, 1.04, 1.04, 5.24, 5.6, stone, flat);
  }
  for (const z of [1.65, -1.65]) { f.box(0, z, 9.6, 1.2, 5.66, 6.4, stone, { plain: true, top: false }); f.cap(rect(0, z, 8.95, 1.2), 5.66, stone, { flags: P, up: false }); } // the lintels
  f.cap(rect(0, 0, 9, 2.2), 6.1, dark, { flags: P, up: false });
  // over it all: a roll, the hollow of the cavetto, the fillet, and a low dark roof
  const top = rect(0, 0, 13.4, 4.24); mould(f, top, [[0.02, 6.3], [0.15, 6.34], [0.17, 6.43], [0.13, 6.52], [0, 6.55], [0.01, 6.75], [0.05, 6.94], [0.13, 7.1], [0.25, 7.22], [0.27, 7.32], [0.36, 7.34], [0.36, 7.6], [0.2, 7.64]], stone, { flags: P });
  f.loft(offset(top, 0.2), 7.64, rect(0, 0, 11, 0.6), 7.98, dark, { flags: P, top: true });

  const n = f.near, T = { flags: k.F.TRIM, out: [0, 0, 1] }, hollow = [[6.57, 0.03], [6.94, 0.09], [7.2, 0.27]], rib = (g, x, w, z) => { for (let i = 0; i < 2; i++) { const [y0, a] = hollow[i], [y1, b] = hollow[i + 1]; g.face([[x - w, y0, z + a], [x + w, y0, z + a], [x + w, y1, z + b], [x - w, y1, z + b]], stone, T); } };
  for (const [a, half, dist] of [[0, 6.7, 2.12], [180, 6.7, 2.12], [90, 2.12, 6.7], [-90, 2.12, 6.7]]) { // the hollow's carved bundles of reeds, all round
    const s = n.at(0, 0, a), m = Math.floor(half / 0.36); for (let i = -m; i <= m; i++) { const x = i * 0.36; if (a === 0 && Math.abs(x) < 2) continue; if (i % 2 && a === 0) for (const d of [-0.085, 0, 0.085]) rib(s, x + d, 0.022, dist); else rib(s, x, i % 2 ? 0.1 : 0.05, dist); }
  }
  // the winged disc: long feathers fanning out from the sun, shorter towards the bottom, a cobra on either side of it
  const lift = (x, y, e) => { const q = Math.max(0, y - 6.6) / 0.6; return [x, y, 2.12 + 0.05 + 0.2 * q * q + e]; };
  for (const t of [-1, 1]) {
    for (let i = 0; i < 9; i++) { const u = i / 9, v = u + 0.08, a = (r, w) => [r, 7.08 - 0.45 * w], b = w => [1.9 - 1.1 * w * w, 7.17 - 0.55 * w];
      for (const [g, e, c] of [[0.045, 0, wall], [0, 0.03, stone]]) { const q = [a(0.16, u - g), b(u - g), b(v + g), a(0.16, v + g)].map(([x, y]) => lift(t * x, y, e)); n.face(q, c, { ...T, flags: c === wall ? T.flags : P }); } }
    n.ball(t * 0.32, 2.37, 6.87, 0.09, stone, { n: 8, m: 4 }); n.box(t * 0.32, 2.3, 0.1, 0.14, 6.62, 6.84, stone, flat);
  }
  n.ball(0, 2.36, 6.87, 0.19, stone, { n: 12, m: 6 });
  n.box(5.2, -2.45, 0.05, 0.5, 5.62, 5.68, dark, flat); n.lathe(5.2, -2.6, [[0.25, 5.1], [0.17, 5.22], [0.13, 5.45], [0.06, 5.56], [0, 5.62]], dark, { n: 10, soft: true }); // the bell, on the side of the graves
  [...'THE DEAD SHALL BE RAISED.'].forEach((ch, i) => { // cut into the lintel
    const x0 = -1.93 + i * 0.155, at = p => [x0 + p[0] * 0.028, 5.93 + p[1] * 0.053];
    for (const run of (FONT[ch] ?? '').split(' ')) for (let j = 0; j + 3 < run.length; j += 2) { const [a, b] = [at([+run[j], +run[j + 1]]), at([+run[j + 2], +run[j + 3]])], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L * 0.016, (b[1] - a[1]) / L * 0.016];
      n.face([[a[0] - u[0] + u[1], a[1] - u[1] - u[0]], [b[0] + u[0] + u[1], b[1] + u[1] - u[0]], [b[0] + u[0] - u[1], b[1] + u[1] + u[0]], [a[0] - u[0] - u[1], a[1] - u[1] + u[0]]].map(([x, y]) => [x, y, 2.3]), dark, T); }
  });
  return f;
}

// The chapel (1872): brick with brownstone trim; a cross-roofed front with one pointed gable, curved like a lancet, facing the gate
function chapel(k) {
  k.home(33, -233); const f = k.at(32.7, -233.2, -18.9, 2.1), n = f.near, T = k.F.TRIM, o = { mat: 'brick', wall: '#b3866e', trim: '#7d5e4f', roof: '#6d717b', roofMat: 'slate', base: { h: 0.6, col: '#8a6654' }, eave: 0, door: 0 };
  const brick = k.style('brownstone', { ...o, win: NONE }), light = k.style('brownstone', { ...o, glass: '#3f4652', win: { type: 'lancet', w: 0.5, h: 1.6, sp: 9 } }), fan = k.style('brownstone', { ...o, wall: '#5d4436', mat: 'plain', glass: '#a3977c', win: { type: 'arched', w: 1.8, h: 3.1, sp: 9 } });
  f.box(0, 0, 7.6, 7, -1.5, 4.2, brick, { plain: true, top: false }); // the front block, its ridge along the street, the roof open in the middle for the gable
  for (const t of [-1, 1]) { const X = t * 3.8, E = t * 4, e = 4.2 - 0.35 * 3.6 / 3.5; f.face([[X, 4.2, 3.5], [X, 7.8, 0], [X, 4.2, -3.5]], brick, { out: [t, 0, 0] }); f.face([[t * 2.1, e, 3.85], [E, e, 3.85], [E, 7.8, 0], [t * 2.1, 7.8, 0]], brick, { flags: k.F.ROOF, out: [0, 1, 1] }); f.face([[t * 2.1, e, 3.85], [E, e, 3.85], [E, e - 0.2, 3.5], [t * 2.1, e - 0.2, 3.5]], brick, { flags: T, out: [0, 0, 1] }); for (const q of [-1, 1]) n.face([[E, e, q * 3.85], [E, 7.8, 0], [X, 7.6, 0], [X, e - 0.2, q * 3.85]], brick, { flags: T, out: [t, 0, 0] }); }
  f.face([[-2.1, 5.7, 2.04], [2.1, 5.7, 2.04], [2.1, 7.8, 0], [-2.1, 7.8, 0]], brick, { flags: k.F.ROOF, out: [0, 1, 1] }); f.face([[-4, 3.84, -3.85], [4, 3.84, -3.85], [4, 7.8, 0], [-4, 7.8, 0]], brick, { flags: k.F.ROOF, out: [0, 1, -1] });
  const w = f.at(0.2, -3.4, 90); w.box(3.1, 0, 6.3, 5, -1.5, 4, brick, { plain: true, top: false }); w.gable(1.65, 0, 9.2, 5, 4, 3.3, brick, { ov: 0.3 }); // the room behind, its roof running into the front block's
  f.box(0.9, -1, 0.8, 0.8, 6, 9.2, brick, { plain: true }); n.band(rect(0.9, -1, 0.8, 0.8), 8.85, 0.2, 0.1, brick);
  const head = (r, q, m = 8) => Array.from({ length: 2 * m + 1 }, (_, i) => { const x = r * Math.sin((i / m - 1) * Math.PI / 2); return [x, 4.25 + headAt(x, r, q)]; }), a = head(2.05, 3.05), b = head(2.4, 3.5);
  f.box(0, 3.5, 4.1, 0.3, -1.5, 4.25, brick, { plain: true, top: false }); f.face([...a].map(([x, y]) => [x, y, 3.65]), brick, { out: [0, 0, 1] }); // the pointed gable
  f.sheet([3.95, 3.66].map(z => a.map(([x, y]) => [x, y, z])), brick, { flags: T, out: [0, -1, 0] });
  for (let i = 0; i + 1 < a.length; i++) { const [p, q] = [b[i], b[i + 1]]; f.face([a[i], a[i + 1], q, p].map(([x, y]) => [x, y, 3.95]), brick, { flags: T, out: [0, 0, 1] }); f.face([[...p, 3.95], [...q, 3.95], [...q, 0], [...p, 0]], brick, { flags: k.F.ROOF, out: [p[0] + q[0], 1, 0] }); }
  for (const t of [-1, 1]) { f.box(t * 2.2, 3.72, 0.5, 0.5, 3.75, 4.3, brick, { flags: T, roof: brick }); f.cap(rect(t * 2.2, 3.72, 0.5, 0.5), 3.75, brick, { flags: T, up: false }); n.open(t * 0.36, 5.05, 3.65, 0.44, 1.3, light, { rise: 0.42, m: 0.1 }); n.box(t * 1.55, 3.68, 0.6, 0.06, 1.5, 2.4, fan, { plain: true }); }
  n.box(0, 3.72, 1.7, 0.16, 4.87, 4.99, brick, { flags: T }); n.open(0, 0.32, 3.65, 1.7, 3.2, fan, { rise: 1.05, m: 0.2, proud: 0.1 }); n.box(0, 3.76, 1.5, 0.14, 0.3, 2.45, fan, { plain: true, roof: fan }); n.steps(0, 3.65, 2.6, 2, brick);
  const bronze = k.style('brownstone', { ...o, mat: 'plain', wall: '#7d6b58', trim: '#7d6b58', win: NONE }); for (const t of [-1, 1]) n.face([[0, 6.55, 3.7], [t * 0.36, 6.82, 3.72], [t * 0.4, 6.6, 3.72], [t * 0.24, 6.42, 3.72], [0, 6.45, 3.7]], bronze, { flags: T, out: [0, 0, 1] }); // the moth
  for (const t of [-1, 1]) { const g = n.at(t * 3.8, 0, t * 90); for (const x of [-0.85, 0, 0.85]) g.open(x, 1.6, 0, 0.5, 1.9, light, { rise: 0.45, m: 0.12 }); g.open(0, 5, 0, 0.42, 1.1, light, { rise: 0.4, m: 0.1 }); for (const x of [-1.7, -4.2]) n.open(0.2 + t * 2.5, 1.3, x - 3.4, 0.8, 1.9, light, { turn: t * 90, rise: 0.3, m: 0.12 }); }
}

// Iron: a pointed bar (seen from both sides), a rail, and a leaf of the gate with its sagging top
const bar = (g, x, y0, y1, w, s, o) => { for (const t of [-1, 1]) g.face([[x - w, y0, t * 0.012], [x + w, y0, t * 0.012], [x + w * 0.5, y1, t * 0.012], [x - w * 0.5, y1, t * 0.012]], s, { ...o, out: [0, 0, t] }); };
const rail = (g, x0, y0, x1, y1, h, s, o) => { for (const t of [-1, 1]) g.face([[x0, y0, t * 0.025], [x1, y1, t * 0.025], [x1, y1 + h, t * 0.025], [x0, y0 + h, t * 0.025]], s, { ...o, out: [0, 0, t] }); };
function leaf(g, L, s, sag, o) {
  const n = Math.round(L / 0.15); g.box(0.04, 0, 0.09, 0.09, 0.05, 2.6, s, { plain: true }); g.near.ball(0.04, 0, 2.68, 0.08, s, { n: 6, m: 4 }); g.box(L, 0, 0.06, 0.06, 0.05, sag(1) + 0.1, s, { plain: true });
  for (let i = 1; i < n; i++) bar(g, i * L / n, 0.1, sag(i / n) + 0.26, 0.016, s, o);
  for (const [y, h] of [[0.1, 0.05], [0.32, 0.04], [1.0, 0.04], [1.2, 0.05]]) rail(g, 0, y, L, y, h, s, o); for (let i = 0; i < 5; i++) rail(g, i * L / 5, sag(i / 5) - 0.03, (i + 1) * L / 5, sag((i + 1) / 5) - 0.03, 0.05, s, o);
}

// the walls: brown rubble under a flat coping, holding up the higher ground inside; and the iron fence along Grove Street
const WALL = [[-71.9, -272.7], [-124.3, -559.2], [39.6, -517.6], [128.4, -422.6], [181.4, -360.2], [139.8, -157]], FENCES = [[[139.8, -157], [32.6, -215.5]], [[20, -222.8], [-71.9, -272.7]]];
const along = (a, b, step, fn) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / step)), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; for (let i = 0; i < n; i++) { const p = i / n, q = (i + 1) / n; fn([a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p], [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q], d, L / n, i); } };
function enclosure(k, iron, T) {
  const s = plainRow(k, { wall: '#6f5049', mat: 'granite', trim: '#9d8070', roof: '#9d8070' }), W = k.at(0, 0, 0, 0), h = (p, n, q) => k.ground(p[0] - n[0] * q, p[1] - n[1] * q); // (n: to the inside; q > 0: outside)
  const N = WALL.map((_, i) => { const [p, q] = [Math.max(0, i - 1), Math.min(4, i)].map(j => { const [a, b] = [WALL[j], WALL[j + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(a[1] - b[1]) / L, (b[0] - a[0]) / L]; }), c = 1 + p[0] * q[0] + p[1] * q[1]; return [(p[0] + q[0]) / c, (p[1] + q[1]) / c]; }); // the corners are mitred, so that the walls meet
  for (let i = 0; i < 5; i++) along(WALL[i], WALL[i + 1], 13, (a, b, d, _, j) => {
    k.home(...a); const n = [-d[1], d[0]], m = [j ? n : N[i], Math.hypot(b[0] - WALL[i + 1][0], b[1] - WALL[i + 1][1]) < 1 ? N[i + 1] : n], E = [a, b];
    const tops = E.map((p, c) => Math.max(h(p, m[c], -1.5) + 1.5, h(p, m[c], 1.2) + 2.2)), foot = Math.min(...E.flatMap((p, c) => [h(p, m[c], -1.5), h(p, m[c], 1.2)])) - 0.7;
    for (const [t, y0, e] of [[1, null, 0.28], [-1, null, 0.28], [1, 0.14, 0.34], [-1, 0.14, 0.34]]) { const p = E.map((q, c) => [q[0] + m[c][0] * e * t, q[1] + m[c][1] * e * t]), lo = y0 ? tops.map(y => y - y0) : [foot, foot]; W.face([[p[0][0], lo[0], p[0][1]], [p[1][0], lo[1], p[1][1]], [p[1][0], tops[1], p[1][1]], [p[0][0], tops[0], p[0][1]]], s, { flags: y0 ? k.F.TRIM : k.F.PLAIN, out: [n[0] * t, 0, n[1] * t] }); }
    W.face([[0, 1], [1, 1], [1, -1], [0, -1]].map(([c, t]) => [E[c][0] + m[c][0] * 0.34 * t, tops[c], E[c][1] + m[c][1] * 0.34 * t]), s, { flags: k.F.TRIM, out: [0, 1, 0] });
  });
  WALL.forEach((p, i) => { k.home(...p); const g = k.at(...p, i % 5 ? 11.9 : -29.5), y = Math.max(0, ...[-1.5, 1.5].map(q => h(p, N[i], q) - g.y)) + 2.5; g.loft(rect(0, 0, 1.3, 1.3), -1.5, rect(0, 0, 0.95, 0.95), y, s, { flags: k.F.PLAIN }); g.box(0, 0, 1.12, 1.12, y, y + 0.2, s, { plain: true, roof: s }); }); // square pillars at the corners, leaning in as they rise
  for (const [A, B] of FENCES) along(A, B, 8.6, (a, b, d, L, i) => { // pickets between cast-iron posts, each stretch level with its own ground
    k.home(...a); const y0 = k.ground(...a), y1 = k.ground(...b), g = k.at(...a, -Math.atan2(d[1], d[0]) * 180 / Math.PI, y0).near, m = Math.round(L / 0.21), up = u => (y1 - y0) * u;
    if (i) { g.box(0, 0, 0.26, 0.26, -0.5, 0.4, iron, { plain: true }); for (const p of [-1, 1]) for (const q of [-1, 1]) g.box(p * 0.12, q * 0.12, 0.06, 0.06, 0.4, 2.05, iron, { plain: true, top: false }); g.box(0, 0, 0.3, 0.3, 1.1, 1.2, iron, { plain: true }); g.box(0, 0, 0.3, 0.3, 2.05, 2.2, iron, { plain: true }); g.loft(rect(0, 0, 0.3, 0.3), 2.2, rect(0, 0, 0.44, 0.44), 2.34, iron, { ...T, top: true }); g.lathe(0, 0, [[0.07, 2.34], [0.09, 2.4], [0.17, 2.5], [0.17, 2.66], [0.22, 2.72], [0, 2.73]], iron, { n: 8 }); } // an open pier, its coved cornice and its urn
    for (let j = 1; j < m; j++) { const x = j * L / m, y = up(j / m); bar(g, x, y + 0.08, y + 1.76, 0.02, iron, T); for (const t of [-1, 1]) g.face([[x - 0.045, y + 1.74, t * 0.014], [x + 0.045, y + 1.74, t * 0.014], [x, y + 2.02, t * 0.014]], iron, { ...T, out: [0, 0, t] }); } for (const [y, t] of [[0.18, 0.06], [1.45, 0.05], [1.68, 0.06]]) rail(g, 0, y, L, up(1) + y, t, iron, T);
  });
}

// The graves stand where the laser found them (cemetery-scan.js): some 4,500 stones in their rows, hedged and curbed family plots, grass
// lanes between the rows. What each looks like is seeded from its size, after photographs: pale marble and granite, brownstone, dark slate.
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', CODE = Object.fromEntries([...LETTERS].map((c, i) => [c, i]));
const read = (text, sizes, each) => { let p = 0; const next = n => { let v = 0; while (n--) v = v * 64 + CODE[text[p++]]; return v; }; while (p < text.length) each(...sizes.map(next)); };
const across = q => q / 10 - 230, along_ = q => q / 10 - 310;
function graves(k) {
  let seed = 1797; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, F = k.F, grid = k.at(37.6, -220.8, -11.9, 0), flat = c => plainRow(k, { mat: 'plain', roofMat: 'plain', ...c });
  const pale = flat({ wall: '#cfcbc0', trim: '#b9b6ad', roof: '#a9a69c' }), warm = flat({ wall: '#b8aa94', trim: '#a0958a', roof: '#c2b7a2' }), red = flat({ wall: '#83594a', trim: '#745045', roof: '#936a59' }), dark = flat({ wall: '#6a6766', trim: '#585759', roof: '#7b7976' });
  const T3 = [F.PLAIN, F.TRIM, F.ROOF | F.FLAT], tone = r => { const s = r < 0.56 ? pale : r < 0.76 ? warm : r < 0.89 ? red : dark; return [s, T3[Math.floor(rnd() * 3)]]; };
  const at = (u, v) => { const [x, , z] = grid.pt([u, 0, v]); k.home(x, z); return k.at(x, z, 78.1, k.ground(x, z)); }; // +x runs along the row
  // a tablet: square, round-headed, with shoulders, or peaked; its back and front and the narrow sides, thinning to an edge at the top
  const HEADS = [w => [[w, 1], [-w, 1]], w => [[w, 0.84], [w * 0.6, 0.96], [0, 1], [-w * 0.6, 0.96], [-w, 0.84]], w => [[w, 0.86], [w * 0.62, 0.88], [0, 1], [-w * 0.62, 0.88], [-w, 0.86]], w => [[w, 0.86], [0, 1], [-w, 0.86]]];
  const tablet = (h, w, H, kind, [s, flags], lean) => { const top = HEADS[kind](w).map(([x, y]) => [x, y * H]), p = [[-w, -0.3], [w, -0.3], ...top], z = (y, t) => lean * y + t * (y > 0 ? 0.035 : 0.075);
    for (const t of [-1, 1]) { h.face(p.map(([x, y]) => [x, y, z(y, t)]), s, { flags, out: [0, 0, t] }); const y = top[0][1]; h.face([[t * w, -0.3, z(-0.3, 1)], [t * w, -0.3, z(-0.3, -1)], [t * w, y, z(y, -1)], [t * w, y, z(y, 1)]], s, { flags, out: [t, 0, 0] }); }
    if (kind === 0) h.face([[-w, H, z(H, 1)], [w, H, z(H, 1)], [w, H, z(H, -1)], [-w, H, z(H, -1)]], s, { flags: F.ROOF | F.FLAT, out: [0, 1, 0] }); };
  const monument = (h, kind, [s, flags], H) => { const o = { flags, top: false }, b = (w, d, y0, y1) => h.box(0, 0, w, d, y0, y1, s, o), lid = (w, d, y) => h.cap(rect(0, 0, w, d), y, s, { flags }), taper = (a, y0, c, y1) => h.loft(rect(0, 0, a, a), y0, rect(0, 0, c, c), y1, s, { flags });
    if (kind === 0) { const w = Math.min(0.62, 0.3 + H * 0.05), y = H * 0.2; b(w * 2, w * 2, -0.3, y * 0.45); lid(w * 2, w * 2, y * 0.45); b(w * 1.45, w * 1.45, y * 0.45, y); lid(w * 1.45, w * 1.45, y); taper(w, y, w * 0.66, H - w * 0.5); taper(w * 0.66, H - w * 0.5, 0, H); } // an obelisk on its pedestal
    else if (kind === 1) { b(1.05, 1.05, -0.3, 0.3); lid(1.05, 1.05, 0.3); b(0.68, 0.68, 0.3, H * 0.76); h.cap(rect(0, 0, 0.94, 0.94), H * 0.76, s, { flags, up: false }); taper(0.94, H * 0.76, 0.94, H * 0.82); taper(0.94, H * 0.82, 0.1, H); } // a pedestal under a hipped cap
    else if (kind === 2) { b(0.85, 0.85, -0.3, 0.3); lid(0.85, 0.85, 0.3); taper(0.6, 0.3, 0.52, H * 0.6); h.box(0, 0, 0.72, 0.72, H * 0.6, H * 0.66, s, { flags }); h.lathe(0, 0, [[0.09, H * 0.66], [0.24, H * 0.84], [0.1, H * 0.94], [0, H]], s, { n: 6, flags }); } // an urn
    else if (kind === 3) { b(0.72, 0.52, -0.3, 0.35); lid(0.72, 0.52, 0.35); b(0.2, 0.17, 0.35, H); h.box(0, 0, 0.8, 0.15, H * 0.68, H * 0.68 + 0.2, s, { flags }); h.cap(rect(0, 0, 0.2, 0.17), H, s, { flags }); } // a cross
    else if (kind === 4) { b(1.8, 0.8, -0.3, H - 0.12); h.box(0, 0, 2, 1, H - 0.12, H, s, { flags }); } // a chest tomb
    else { b(0.8, 0.8, -0.3, 0.35); lid(0.8, 0.8, 0.35); h.lathe(0, 0, [[0.27, 0.35], [0.22, H * 0.94], [0, H]], s, { n: 8, flags }); } }; // a broken column
  let style = 0, row = [pale, 0]; read(STONES, [2, 2, 1, 1], (a, b, hh, e) => {
    const u = across(a), v = along_(b), H = hh * 0.15 + 0.08, wide = e * 0.1, f = at(u, v), h = f.near, t = tone(rnd()); if (rnd() < 0.35) { style = Math.floor(rnd() * 4); row = t; } // a family's stones are alike
    if (H < 0.42) return h.box(0, 0, 0.42, 0.16, -0.2, Math.max(0.2, H - 0.05), t[0], { flags: t[1], under: false }); // a footstone
    if (H > 2.5) return monument(f, H > 3 || rnd() < 0.5 ? 0 : 3, [rnd() < 0.7 ? warm : t[0], t[1]], H + 0.15);
    if (H > 1.75) return monument(f, [0, 0, 1, 2, 3, 5][Math.floor(rnd() * 6)], t, H);
    if (wide > 0.75 && H > 0.6) return monument(h, H < 1.05 ? 4 : 1 + Math.floor(rnd() * 2), t, H);
    if (H > 1.3 && rnd() < 0.4) return monument(h, [0, 1, 2, 3][Math.floor(rnd() * 4)], t, H);
    const w = 0.25 + Math.min(0.18, H * 0.13) + rnd() * 0.05, stands = H > 0.95 && rnd() < 0.4; if (stands) h.box(0, 0, w * 2 + 0.22, 0.4, -0.3, 0.2, row[0], { flags: F.TRIM, under: false }); // some on a plinth
    tablet(h, w, H, style, row, stands ? 0 : (rnd() - 0.5) * 0.09);
  });
  // the clipped hedges and ground cover (the evergreens are trees: tools/place.mjs)
  const leaf = flat({ wall: '#5f8550', trim: '#5f8550', roof: '#749a5c' }), P = { flags: F.PLAIN };
  read(HEDGES, [2, 2, 2, 2, 1], (a, b, w, l, h) => { const u = across(a), v = along_(b), g = at(u, v).near, H = h * 0.15, y = (x, z) => { const q = g.pt([x, 0, z]); return k.ground(q[0], q[2]) - g.y; }, W = l / 10 + 0.05, D = w / 10 + 0.05, lo = Math.min(y(-W / 2, 0), y(W / 2, 0)) - 0.4, c = Math.min(0.14, H * 0.3); g.loft(rect(0, 0, W, D), lo, rect(0, 0, W, D), H - c, leaf, P); g.loft(rect(0, 0, W, D), H - c, rect(0, 0, W - c, D - c), H, leaf, { flags: F.ROOF, top: true }); });
  // granite curbs: low ones round the plots, and along both sides of the paved avenues
  const curb = (A, B, w, h) => along(A, B, 9, (a, b, d) => { k.home(...a); const n = [-d[1] * w / 2, d[0] * w / 2], W = k.at(0, 0, 0, 0).near, y = [k.ground(...a), k.ground(...b)], E = [a, b];
    const at3 = (i, t, q) => [E[i][0] + n[0] * t, y[i] + q, E[i][1] + n[1] * t]; W.face([at3(0, 1, h), at3(1, 1, h), at3(1, -1, h), at3(0, -1, h)], warm, { flags: F.ROOF | F.FLAT, out: [0, 1, 0] }); for (const t of [-1, 1]) W.face([at3(0, t, -0.25), at3(1, t, -0.25), at3(1, t, h), at3(0, t, h)], warm, { flags: F.TRIM, out: [n[0] * t, 0, n[1] * t] }); });
  const world = (a, b) => { const [x, , z] = grid.pt([across(a), 0, along_(b)]); return [x, z]; };
  read(CURBS, [2, 2, 2, 2], (a, b, c, d) => curb(world(a, b), world(c, d), 0.2, 0.24));
  for (const line of EDGES.split(' ')) { let last = null; read(line, [2, 2], (a, b) => { const p = world(a, b); if (last) curb(last, p, 0.16, 0.05); last = p; }); }
  // the oldest stones, brought here from the Green, stand edge to edge against the west and the north wall
  for (const i of [0, 1, 2]) { const [A, B] = [WALL[i], WALL[i + 1]], L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-d[1], d[0]]; for (let q = 4; q < L - 3; q += 0.62 + rnd() * 0.06) { const x = A[0] + d[0] * q + n[0] * 0.52, z = A[1] + d[1] * q + n[1] * 0.52; k.home(x, z);
    tablet(k.at(x, z, Math.atan2(n[0], n[1]) * 180 / Math.PI, k.ground(x, z)).near, 0.24 + rnd() * 0.055, 0.5 + rnd() * 0.45, 1 + Math.floor(rnd() * 2), [rnd() < 0.5 ? red : dark, T3[Math.floor(rnd() * 3)]], -0.1); } }
}

export function build(k) {
  const f = gate(k), iron = plainRow(k, { wall: '#35322f', trim: '#35322f', roof: '#35322f' }), T = { flags: k.F.TRIM };
  // the iron gates, standing open into the cemetery
  for (const t of [-1, 1]) { leaf(f.near.at(t * 1.72, 1.5, 90 + t * 8), 1.72, iron, u => 1.75 + 0.55 * (1 - u) ** 2.5, T); leaf(f.near.at(t * 4.36, 1.5, 90 + t * 6), 1.5, iron, u => 1.8 + 1.9 * (u - 0.5) ** 2, T); }
  chapel(k); enclosure(k, iron, T); graves(k);
}
