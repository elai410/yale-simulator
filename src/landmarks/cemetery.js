// Grove Street Cemetery, the New Haven Burial Ground (1797). The Egyptian Revival gate (Henry Austin, 1845) is built from the measured
// drawings of 1964: two battered brownstone pylons 14.6 m across, two lotus-bud columns between them, square piers behind, and one
// deep cavetto cornice over all. Behind it the little brick chapel, the iron fence on Grove Street, the stone wall on the other three
// sides, and the family plots in rows along the avenues.
import { headAt, ngon, offset, rect } from '../landmark-kit.js';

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
  const s = plainRow(k, { wall: '#8a6b5b', mat: 'granite', trim: '#9d8070', roof: '#9d8070' }), W = k.at(0, 0, 0, 0), h = (p, n, q) => k.ground(p[0] - n[0] * q, p[1] - n[1] * q); // (n: to the inside; q > 0: outside)
  const N = WALL.map((_, i) => { const [p, q] = [Math.max(0, i - 1), Math.min(4, i)].map(j => { const [a, b] = [WALL[j], WALL[j + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(a[1] - b[1]) / L, (b[0] - a[0]) / L]; }), c = 1 + p[0] * q[0] + p[1] * q[1]; return [(p[0] + q[0]) / c, (p[1] + q[1]) / c]; }); // the corners are mitred, so that the walls meet
  for (let i = 0; i < 5; i++) along(WALL[i], WALL[i + 1], 13, (a, b, d, _, j) => {
    k.home(...a); const n = [-d[1], d[0]], m = [j ? n : N[i], Math.hypot(b[0] - WALL[i + 1][0], b[1] - WALL[i + 1][1]) < 1 ? N[i + 1] : n], E = [a, b];
    const tops = E.map((p, c) => Math.max(h(p, m[c], -1.5) + 1.5, h(p, m[c], 1.2) + 2.2)), foot = Math.min(...E.flatMap((p, c) => [h(p, m[c], -1.5), h(p, m[c], 1.2)])) - 0.7;
    for (const [t, y0, e] of [[1, null, 0.28], [-1, null, 0.28], [1, 0.14, 0.34], [-1, 0.14, 0.34]]) { const p = E.map((q, c) => [q[0] + m[c][0] * e * t, q[1] + m[c][1] * e * t]), lo = y0 ? tops.map(y => y - y0) : [foot, foot]; W.face([[p[0][0], lo[0], p[0][1]], [p[1][0], lo[1], p[1][1]], [p[1][0], tops[1], p[1][1]], [p[0][0], tops[0], p[0][1]]], s, { flags: y0 ? k.F.TRIM : k.F.PLAIN, out: [n[0] * t, 0, n[1] * t] }); }
    W.face([[0, 1], [1, 1], [1, -1], [0, -1]].map(([c, t]) => [E[c][0] + m[c][0] * 0.34 * t, tops[c], E[c][1] + m[c][1] * 0.34 * t]), s, { flags: k.F.TRIM, out: [0, 1, 0] });
  });
  for (const p of [WALL[0], WALL[5]]) { k.home(...p); k.at(...p, -29.5).box(0, 0, 0.9, 0.9, -1.5, 2.7, s, { plain: true, roof: s }); }
  for (const [A, B] of FENCES) along(A, B, 8.6, (a, b, d, L, i) => { // pickets between cast-iron posts, each stretch level with its own ground
    k.home(...a); const y0 = k.ground(...a), y1 = k.ground(...b), g = k.at(...a, -Math.atan2(d[1], d[0]) * 180 / Math.PI, y0).near, m = Math.round(L / 0.28), up = u => (y1 - y0) * u;
    if (i) { g.box(0, 0, 0.26, 0.26, -0.5, 0.4, iron, { plain: true }); g.box(0, 0, 0.17, 0.17, 0.4, 2.25, iron, { plain: true, top: false }); g.box(0, 0, 0.3, 0.3, 2.25, 2.35, iron, { plain: true }); g.ball(0, 0, 2.47, 0.13, iron, { n: 6, m: 3 }); }
    for (let j = 1; j < m; j++) bar(g, j * L / m, up(j / m) + 0.08, up(j / m) + 1.95, 0.02, iron, T); for (const [y, t] of [[0.18, 0.06], [1.45, 0.05], [1.68, 0.06]]) rail(g, 0, y, L, up(1) + y, t, iron, T);
  });
}

// The graves: family plots in rows along the avenues, thickest near the gate. Everything is seeded, so they always stand in the same places.
const AVENUES = [-168, -142.4, -117.3, -90.3, -64.2, -39, -24.2, 0.5, 27.4, 54, 81.8, 106.6, 124], PATHS = [ // in the avenues' own frame: across, along
  [[-168, -180], [-142, -178], [-90, -175], [0.6, -171], [54, -168], [102, -165]], [[-113, -34], [-61, -20.5], [-23, -8.7], [-6, -3.9], [0, 0], [27.6, 9.5], [82, 26.2], [107, 32]], [[107, -160], [82, -178.5], [54, -197], [27.7, -215], [1, -232.7], [-25, -250.6], [-64, -279], [-73, -286], [-117, -288], [-217, -292.6]]];
const away = (u, v, line) => Math.min(...line.slice(1).map((b, i) => { const a = line[i], d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((u - a[0]) * d[0] + (v - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); return Math.hypot(u - a[0] - d[0] * t, v - a[1] - d[1] * t); }));
const inside = (x, z) => { let c = false; for (let i = 0, j = WALL.length - 1; i < WALL.length; j = i++) { const [a, b] = WALL[i], [p, q] = WALL[j]; if (b > z !== q > z && x < (p - a) * (z - b) / (q - b) + a) c = !c; } return c; };
function graves(k) {
  let seed = 1797; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, F = k.F, TONE = [[0, F.PLAIN], [0, F.TRIM], [0, F.ROOF | F.FLAT], [0, F.PLAIN], [0, F.TRIM], [1, F.PLAIN], [1, F.TRIM], [1, F.ROOF | F.FLAT]];
  const rows = [plainRow(k, { wall: '#d2ccbf', trim: '#bfbbb0', roof: '#aeaba2' }), plainRow(k, { wall: '#99958e', trim: '#8f6f60', roof: '#7f7c78' })], grid = k.at(37.6, -220.8, -11.9, 0);
  const slab = (h, x, w, H, kind, [s, flags], far) => { // flat, round-shouldered or peaked; the far ones thin to an edge at the top
    const r = rows[s], top = kind === 0 ? [[w, H], [-w, H]] : kind === 1 ? [[w, H * 0.84], [w * 0.55, H], [-w * 0.55, H], [-w, H * 0.84]] : [[w, H * 0.86], [0, H], [-w, H * 0.86]], p = [[-w, -0.3], [w, -0.3], ...top];
    for (const t of [-1, 1]) { h.face(p.map(([a, y], i) => [x + a, y, i > 1 && far ? 0 : t * 0.06]), r, { flags, out: [0, 0, t] }); if (far) h.face([[x + t * w, -0.3, 0.06], [x + t * w, -0.3, -0.06], [x + t * w, top[0][1], 0]], r, { flags, out: [t, 0, 0] }); }
    if (!far) for (let i = 1; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; h.face([[x + a[0], a[1], 0.06], [x + a[0], a[1], -0.06], [x + b[0], b[1], -0.06], [x + b[0], b[1], 0.06]], r, { flags, out: [b[1] - a[1], a[0] - b[0], 0] }); }
  };
  const monument = (h, x, kind, [s, flags], H) => { const r = rows[s], o = { flags, top: false }, b = (w, d, y0, y1, e = o) => h.box(x, 0, w, d, y0, y1, r, e), lid = (w, y) => h.cap(rect(x, 0, w, w), y, r, { flags }), taper = (w0, y0, w1, y1) => h.loft(rect(x, 0, w0, w0), y0, rect(x, 0, w1, w1), y1, r, { flags });
    if (kind === 0) { const w = H * 0.1; b(w * 2.2, w * 2.2, -0.3, H * 0.1); lid(w * 2.2, H * 0.1); taper(w * 1.25, H * 0.1, w * 0.82, H * 0.92); taper(w * 0.82, H * 0.92, 0, H); } // an obelisk
    else if (kind === 1) { b(1.15, 1.15, -0.3, 0.35); lid(1.15, 0.35); b(0.75, 0.75, 0.35, H * 0.72); taper(1.02, H * 0.72, 0.3, H); h.cap(rect(x, 0, 1.02, 1.02), H * 0.72, r, { flags, up: false }); } // a pedestal with a hipped cap
    else if (kind === 2) { b(0.95, 0.95, -0.3, 0.4); lid(0.95, 0.4); taper(0.66, 0.4, 0.56, H * 0.62); h.box(x, 0, 0.78, 0.78, H * 0.62, H * 0.68, r, { flags }); h.lathe(x, 0, [[0.09, H * 0.68], [0.25, H * 0.85], [0.1, H * 0.95], [0, H]], r, { n: 6, flags }); } // one with an urn
    else if (kind === 3) { b(0.8, 0.6, -0.3, 0.45); lid(0.8, 0.45); b(0.2, 0.18, 0.45, H); h.box(x, 0, 0.85, 0.16, H * 0.68, H * 0.68 + 0.2, r, { flags }); h.cap(rect(x, 0, 0.2, 0.18), H, r, { flags }); } // a cross
    else { b(1.9, 0.9, -0.3, 0.7); h.box(x, 0, 2.1, 1.1, 0.7, 0.82, r, { flags }); } }; // a chest tomb
  const at = (u, v) => { const [x, , z] = grid.pt([u, 0, v]); k.home(x, z); return k.at(x, z, 78.1, k.ground(x, z)); };
  for (const [u, v, H] of [[96, -150, 8.6], [-31, -120, 6.5], [40, -60, 5.4]]) monument(at(u, v), 0, 0, TONE[5], H); // the tallest obelisks
  for (let i = 0; i + 1 < AVENUES.length; i++) for (const side of AVENUES[i + 1] - AVENUES[i] < 18 ? [0.5] : [0.24, 0.76]) for (let v = 24; v > -285; v -= 6.4) {
    const u = AVENUES[i] + (AVENUES[i + 1] - AVENUES[i]) * side + (rnd() - 0.5) * 1.2, r = rnd(), r2 = rnd(), w = v + (rnd() - 0.5) * 1.2, near = Math.max(0, -v + 0.31 * u); // how far in from Grove Street
    if (r > 1 - near / 140 && r > 0.1) continue; const [x, , z] = grid.pt([u, 0, w]);
    if (!inside(x, z) || PATHS.some(p => away(u, w, p) < 5.5) || Math.hypot(x - 33.5, z + 236) < 11 || WALL.slice(1).some((b, j) => away(x, z, [WALL[j], b]) < 3) || FENCES.some(q => away(x, z, q) < 3)) continue;
    const h = at(u, w), tone = TONE[Math.floor(rnd() * 8)];
    if (r2 < 0.42) { const kind = [0, 1, 1, 2, 2, 3, 3, 4][Math.floor(rnd() * 8)]; monument(h, 0, kind, tone, kind === 0 ? 3 + rnd() * 1.8 : 1.9 + rnd() * 0.7); if (rnd() < 0.55) for (const t of [-1, 1]) slab(h.near, t * (1.7 + rnd() * 0.4), 0.27, 0.65 + rnd() * 0.3, 1, tone, near > 45); }
    else { const m = 2 + Math.floor(rnd() * 3), kind = Math.floor(rnd() * 3), H = 0.75 + rnd() * 0.5; for (let j = 0; j < m; j++) slab(h.near, (j - (m - 1) / 2) * 1.35, 0.27 + rnd() * 0.07, H * (0.85 + rnd() * 0.3), kind, rnd() < 0.7 ? tone : TONE[Math.floor(rnd() * 8)], near > 45); }
  }
}

export function build(k) {
  const f = gate(k), iron = plainRow(k, { wall: '#35322f', trim: '#35322f', roof: '#35322f' }), T = { flags: k.F.TRIM };
  // the iron gates, standing open into the cemetery
  for (const t of [-1, 1]) { leaf(f.near.at(t * 1.72, 1.5, 90 + t * 8), 1.72, iron, u => 1.75 + 0.55 * (1 - u) ** 2.5, T); leaf(f.near.at(t * 4.36, 1.5, 90 + t * 6), 1.5, iron, u => 1.8 + 1.9 * (u - 0.5) ** 2, T); }
  chapel(k); enclosure(k, iron, T); graves(k);
}
