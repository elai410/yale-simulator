// Battell Chapel (Russell Sturgis, 1874-76), Elm and College Streets: High Victorian Gothic in rough brown sandstone and pale
// limestone, a memorial to the Yale men who died in the Civil War. A nave with an apse at the corner, a transept with a rose window on
// Elm Street, two octagonal towers with stone spires at the other end, one of them with the college clock. Walls and roofs off the
// 2023 laser scan; the towers, which the scan leaves out, and all openings after photographs.
import { ngon, rect } from '../landmark-kit.js';

export const name = 'Battell Chapel', replaces = ['w139753873'];
export function build(k) {
  k.home(-13, 120); const f = k.at(-11.43, 120.63, -27.65, 1), { ONE, PLAIN, TRIM } = k.F; // +x is College Street, -z Elm Street, +z the lawn
  const base = { wall: '#937466', mat: 'granite', trim: '#c8b999', roof: '#66717f', glass: '#6d7883', doorCol: '#54392b', base: null, crenel: 0 };
  const S = (o = {}, type = 'none') => k.style('brownstone', { ...base, ...o, win: { type, w: 1, h: 2, sp: 4, sill: 1 } }), LIME = { wall: '#c8b999', mat: 'ashlar', roof: '#c8b999', roofMat: 'flat' }, BROWN = { wall: '#9a7f70', mat: 'ashlar', trim: '#9a7f70', roof: '#9a7f70', roofMat: 'flat' }, TAN = { wall: '#a8957e', mat: 'ashlar', trim: '#a8957e', roof: '#a8957e', roofMat: 'flat' };
  const stone = S({ roof: '#8b7163', roofMat: 'flat' }), slate = S(), lime = S(LIME), brown = S(BROWN), tan = S(TAN), glass = S({}, 'curtain_wall'), lights = S({ glass: '#4a525c' }, 'lancet'), louvre = S({ doorCol: '#4c443d' }, 'louvre'), door = S({}, 'door'), carved = S({ wall: '#97866f', mat: 'plain', trim: '#97866f', roof: '#97866f', roofMat: 'flat' }), banded = S({ wall: '#b9a88a', mat: 'plain', roof: '#b9a88a', roofMat: 'flat' }), copper = S({ wall: '#7fae9c', mat: 'plain', trim: '#7fae9c', roof: '#7fae9c', roofMat: 'flat' }), clock = S({ glass: '#2f343c', doorCol: '#3a3530' }, 'clock'), brass = S({ wall: '#b08d4c', mat: 'plain', trim: '#b08d4c', roof: '#b08d4c', roofMat: 'flat' }), leaf = S({ wall: '#527a3c', mat: 'plain', trim: '#527a3c', roof: '#527a3c', roofMat: 'flat' }), gloom = S({ wall: '#38332f', mat: 'plain', trim: '#38332f', roof: '#38332f', roofMat: 'flat' }), iron = S({ wall: '#2f3134', mat: 'plain', trim: '#2f3134', roof: '#2f3134', roofMat: 'flat' });
  const EAVE = 14.3, STRING = [6.75, 0.42], CORNICE = [13.75, 0.55];

  const bar = (s, x0, x1, z, y, h, o, m = lime) => { s.box((x0 + x1) / 2, z + o / 2, x1 - x0, o, y, y + h, m, { plain: true, roof: m, sides: i => i === 2 ? false : null }); s.cap(rect((x0 + x1) / 2, z + o / 2, x1 - x0, o), y, m, { up: false }); };
  const courses = (s, x0, x1, z) => { const n = s.near; bar(n, x0, x1, z, ...STRING, 0.22); bar(s, x0, x1, z, ...CORNICE, 0.2, carved); { const c = Math.round((x1 - x0) / 0.7); for (let i = 0; i < c; i++) n.box(x0 + (i + 0.5) * (x1 - x0) / c, z + 0.12, 0.24, 0.24, CORNICE[0] - 0.24, CORNICE[0], brown, { plain: true, sides: j => j === 2 ? false : null }); } bar(n, x0, x1, z, CORNICE[0] + CORNICE[1], 0.2, 0.34); bar(n, x0, x1, z, -1.5, 2.35, 0.14, brown); };
  // limestone arches on colonnettes, blind but for the ones listed in `lit`
  const arcade = (s, x0, x1, z, n, lit = [], w = 0.86, flat = false) => { const q = s.near, p = (x1 - x0) / n; bar(q, x0, x1, z, 2.12, 0.26, 0.4);
    q.arches([x0, z + 0.26], [x1, z + 0.26], 4.95, 6.76, lime, { n, w: p - 0.3, spring: 0.05, rise: (p - 0.3) * 0.6, depth: 0.26, back: false });
    for (let i = 0; i <= n; i++) { q.lathe(x0 + i * p, z + 0.16, [[0.17, 2.38], [0.16, 2.5], [0.1, 2.62], [0.1, 4.5], [0.13, 4.54], [0.11, 4.6], [0.2, 4.96]], lime, { n: 6 }); if (lit.includes(i)) s.open(x0 + (i + 0.5) * p, 2.75, z, w, flat ? 2.15 : 2.6, lights, { rise: flat ? 0 : w / 2, m: 0.12, proud: 0.05 }); } };
  const tall = (s, x, z, y = 7.35) => { s.open(x, y, z, 1.12, 4.5, glass, { rise: 0.72, m: 0.24, proud: 0.13 }); for (const q of [-1, 1]) s.near.box(x + q * 0.9, z + 0.05, 0.5, 0.1, y + 3.45, y + 3.8, lime, { plain: true }); };
  // outlines (x, y) round a point, and glass or stone cut to them
  const turn = (r, n, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + r * Math.sin(i / n * 2 * Math.PI), y + r * Math.cos(i / n * 2 * Math.PI)]), foil = r => [0, 90, 180, 270].map(a => [[0, 0], ...[-95, -48, 0, 48, 95].map(b => [r * (0.52 * Math.cos(a * Math.PI / 180) + 0.48 * Math.cos((a + b) * Math.PI / 180)), r * (0.52 * Math.sin(a * Math.PI / 180) + 0.48 * Math.sin((a + b) * Math.PI / 180))])]);
  const pane = (s, y, z, P, c = [0, 0], w = 4.2) => s.face(P.map(([a, b]) => [a, y + b, z]), glass, { flags: ONE, out: [0, 0, 1], uv: P.map(([a, b]) => [c[0] - a, b - c[1] + 1.4, 2.8, w]) });
  const slab = (s, y, z, d, P, m = lime) => { s.face(P.map(([a, b]) => [a, y + b, z + d]), m, { out: [0, 0, 1] }); P.forEach((a, i) => { const b = P[(i + 1) % P.length]; s.near.face([[a[0], y + a[1], z], [b[0], y + b[1], z], [b[0], y + b[1], z + d], [a[0], y + a[1], z + d]], m, { flags: TRIM, out: [a[0] + b[0], a[1] + b[1], 0] }); }); };
  const slit = (s, z, y, h) => s.open(0, y, z, 0.42, h, glass, { rise: 0.3, m: 0.2, proud: 0.1 });
  // a gabled limestone porch: x its middle, y the doorstep
  const portal = (s, x, z, y) => { const n = s.near, d = 0.55, Z = z + d;
    s.arches([x - 1.3, Z], [x + 1.3, Z], y - 2, y + 3.55, lime, { w: 1.74, spring: 4.25, rise: 1.05, depth: d, back: false }); for (const q of [-1, 1]) s.wall(q < 0 ? [x - 1.3, z] : [x + 1.3, Z], q < 0 ? [x - 1.3, Z] : [x + 1.3, z], y - 2, y + 3.55, lime, { plain: true }); s.cap(rect(x, z + d / 2, 1.74, d), y, brown);
    s.at(x, z + 0.31, 90).gable(0, 0, 0.62, 2.85, y + 3.35, 2.35, brown, { ov: 0.12, ends: lime }); n.open(x, y, z, 1.6, 2.35, door, { m: 0.06, proud: 0.03 }); n.box(x, z + 0.1, 1.8, 0.16, y + 2.4, y + 2.62, lime, { plain: true }); slab(n.at(x, 0), y + 3.12, z, 0.08, turn(0.42, 12)); for (const P of foil(0.3)) pane(n.at(x, 0), y + 3.12, z + 0.12, P); for (const P of foil(0.24)) pane(n.at(x, 0), y + 4.3, Z + 0.12, P);
    for (const q of [-1, 1]) { n.cyl(x + q * 1.08, Z + 0.1, 0.11, y, y + 2.1, brown, { n: 8 }); n.box(x + q * 1.08, Z + 0.1, 0.34, 0.3, y + 2.1, y + 2.3, lime, { plain: true }); n.box(x + q * 1.08, Z + 0.1, 0.34, 0.3, y - 2, y, lime, { plain: true }); } };
  // a corner pier that rises above the eaves and ends in a steep cap
  const pier = (x, z, w, top, y0 = -1.5) => { f.box(x, z, w, w, y0, top, stone, { plain: true, top: false }); for (const a of [0, 90]) f.at(x, z, a).gable(0, 0, w + 0.1, w + 0.1, top, 1.15, brown, { ov: 0.06, ends: brown }); f.loft(rect(x, z, 0.62, 0.62), top + 0.7, rect(x, z, 0.3, 0.3), top + 1.6, brown, { top: true }); const r = rect(x, z, w, w), n = f.near; n.ball(x, z, top + 1.7, 0.2, brown, { n: 6, m: 4 });
    n.band(r, top - 0.22, 0.24, 0.1, brown); n.band(r, ...CORNICE, 0.18, carved); n.band(r, CORNICE[0] + CORNICE[1], 0.2, 0.3, lime); if (y0 < 0) { n.band(r, ...STRING, 0.2, lime); n.band(r, -1.5, 2.35, 0.14, brown); } };
  const coping = (s, half, y, rise, z) => { for (const q of [-1, 1]) { const L = Math.hypot(half, rise), c = half / L * 0.3, e = rise / L * 0.3, A = [q * half, y], B = [0, y + rise]; for (const [o, dz] of [[z + 0.1, 1], [z - 0.45, -1]]) s.face([[A[0], A[1], o], [B[0], B[1], o], [B[0], B[1] + 0.42, o], [A[0] + q * e, A[1] + c, o]], brown, { flags: TRIM, out: [0, 0, dz] }); s.face([[A[0] + q * e, A[1] + c, z + 0.1], [B[0], B[1] + 0.42, z + 0.1], [B[0], B[1] + 0.42, z - 0.45], [A[0] + q * e, A[1] + c, z - 0.45]], brown, { flags: TRIM, out: [q, 1, 0] }); } }; // the weathered edge of a gable

  // nave and transepts
  f.gable(-3.25, -1.8, 29.1, 16.2, EAVE, 10, slate, { ov: 0.3, ends: stone }); f.wall([11.3, -9.9], [-17.8, -9.9], -1.5, EAVE, stone, { plain: true }); f.wall([-17.8, 6.3], [11.3, 6.3], -1.5, EAVE, stone, { plain: true }); f.wall([-17.8, -9.9], [-17.8, 6.3], -1.5, EAVE, stone, { plain: true }); f.wall([11.3, 6.3], [11.3, -9.9], 8, EAVE, stone, { plain: true }); f.wall([11.3, -7.1], [11.3, -9.9], -1.5, 8, stone, { plain: true }); courses(f.at(11.3, -7.76, 90), -0.56, 0.56, 0); // (the last: the corner beside the apse)
  coping(f.at(11.3, -1.8, 90), 8.1, EAVE, 10, 0); coping(f.at(-17.8, -1.8, -90), 8.1, EAVE, 10, 0);
  f.at(5.95, -7.3, 90).gable(0, 0, 11, 12.5, EAVE, 7.6, slate, { ov: 0.25, ends: stone }); f.prism([[-0.3, -9.5], [12.2, -9.5], [12.2, -12.8], [-0.3, -12.8]], -1.5, EAVE, stone, { plain: true, top: false });
  f.at(5.4, 5.2, 90).gable(0, 0, 14, 12.6, EAVE, 7.5, slate, { ov: 0.25, ends: stone }); f.prism([[-0.9, 12.2], [11.7, 12.2], [11.7, 5.3], [-0.9, 5.3]], -1.5, EAVE, stone, { plain: true, top: false }); coping(f.at(5.4, 12.2), 6.3, EAVE, 7.5, 0);
  for (const [x, z] of [[12.05, -12.65], [-0.15, -12.65], [11.95, -8.9]]) pier(x, z, 1.15, 17); pier(-0.75, 12.05, 1.1, 16.6, 9); pier(11.5, 12, 1.1, 16.6);

  // Elm Street: the transept under its rose window
  const s = f.at(5.95, 0, 180), n = s.near, Z = 12.8;
  courses(s, -5.6, 5.6, Z); coping(s, 6.25, EAVE + 0.1, 7.6, Z); arcade(s, -5.2, 5.2, Z, 6, [2, 3], 0.95, true);
  slab(s, 10.55, Z, 0.2, turn(2.12, 28)); for (const P of foil(1)) pane(s, 10.55, Z + 0.26, P); for (const c of turn(1.6, 14)) pane(n, 10.55, Z + 0.26, turn(0.22, 10, ...c), c, 1.4); // a great wheel of limestone, pierced
  s.open(0, 16.2, Z, 1, 1.75, lights, { m: 0.36, proud: 0.12 }); slab(s, 19.1, Z, 0.12, turn(0.72, 4)); for (const P of foil(0.46)) pane(s, 19.1, Z + 0.18, P);
  for (const q of [-1, 1]) { const x = q * 3.72; n.box(x, Z + 0.05, 0.95, 0.1, 8.75, 11.85, lime, { plain: true }); n.box(x, Z + 0.07, 0.56, 0.14, 9.05, 11.55, carved, { plain: true }); for (const y of [8.7, 11.55, 10.1]) n.box(x, Z + 0.06, y > 10 && y < 11 ? 1.4 : 1.25, 0.12, y, y + 0.34, lime, { plain: true }); }
  courses(f.at(-0.3, -11, -90), -1.1, 1.1, 0);
  // the nave beside it, and a doorway next to the tower
  const N = f.at(0, 0, 180), W = 9.9; courses(N, 0.4, 17.4, W); arcade(N, 0.6, 14.2, W, 8, [4, 5, 6]); for (const x of [1.6, 5.05, 8.5, 11.95, 15.4]) tall(N, x, W); portal(N, 15.75, W, 1.15); N.at(0, 0, 0, -1.45).steps(15.75, W + 0.55, 2.6, 15, brown, { rise: 0.173, run: 0.3 });
  // between transept and apse: another window over another doorway
  const E = f.at(12.2, -10.85, 90); courses(E, -1.26, 1.25, 0); tall(E, 0, 0); portal(E, 0, 0, 1.15); E.at(0, 0, 0, -1.45).steps(0, 0.55, 2.6, 15, brown, { rise: 0.173, run: 0.3 });

  // the apse: five sides of a decagon, a tall window in each, arches all round below
  const C = [13.9, -0.95], R = 6.25, ring = [[11.3, C[1] + R], ...[90, 54, 18, -18, -54, -90].map(a => [C[0] + R * Math.cos(a * Math.PI / 180), C[1] + R * Math.sin(a * Math.PI / 180)]), [11.3, C[1] - R]], AP = [12.75, C[1]];
  f.prism(ring, -1.5, EAVE - 0.1, stone, { plain: true, top: false, sides: i => i === 7 ? false : null }); f.spire(ring.map(([x, z]) => [AP[0] + (x - AP[0]) * 1.06, AP[1] + (z - AP[1]) * 1.06]), EAVE - 0.05, 21.8, slate, { at: AP });
  for (let i = 0; i < 7; i++) { const [a, b] = [ring[i], ring[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), v = f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), h = L / 2; courses(v, -h - 0.04, h + 0.04, 0); arcade(v, -h, h, 0, 2, []); if (i && i < 6) { tall(v, 0, 0); v.near.open(0, 1.05, 0.14, 0.9, 0.5, lights, { m: 0.08, proud: 0.03 }); } }
  const c = f.at(...AP).near; c.lathe(0, 0, [[0.22, 21.5], [0.12, 22.1], [0.3, 22.5], [0.3, 22.65], [0.07, 22.8], [0.06, 24.6]], copper, { n: 8 }); for (const [w, y] of [[1.15, 23.5], [0.5, 24.15]]) c.at(0, 0, 25).box(0, 0, w, 0.1, y, y + 0.12, copper, { plain: true }); for (const q of [-1, 1]) c.at(0, 0, 25).ball(q * 0.62, 0, 23.56, 0.12, copper, { n: 6, m: 4 }); c.ball(0, 0, 24.7, 0.13, copper, { n: 6, m: 4 });
  courses(f.at(11.7, 8.75, 90), -3.4, 3.4, 0);
  // the stair tower between the apse and Farnam Hall, under a cap of banded stone
  f.box(12.75, 8.55, 2.3, 2.3, -1.5, 18.6, stone, { plain: true }); for (const [y, h, o, m] of [[...STRING, 0.2, lime], [...CORNICE, 0.18, carved], [18.35, 0.35, 0.18, lime]]) f.near.band(rect(12.75, 8.55, 2.3, 2.3), y, h, o, m);
  for (const a of [0, 90, 180, 270]) { const v = f.at(12.75, 8.55, a); for (const q of [-1, 0, 1]) v.open(q * 0.58, 16, 1.15, 0.36, 1.95, louvre, { rise: 0.18, m: 0.1, proud: 0.06 }); v.near.box(0, 1.2, 2.1, 0.12, 15.72, 15.9, lime, { plain: true }); }
  for (let i = 0; i < 7; i++) { const w = t => 2.55 * (1 - t / 7.3), y = t => 18.7 + t * 0.56; f.loft(rect(12.75, 8.55, w(i), w(i)), y(i), rect(12.75, 8.55, w(i + 1), w(i + 1)), y(i + 1), i % 2 ? banded : tan, { top: i === 6 }); } f.near.ball(12.75, 8.55, 22.75, 0.22, tan, { n: 8, m: 5 });

  // the lawn side: a low aisle of 1927 with arched windows and mullioned ones above, a round-headed door at its west end
  f.box(-10.45, 9.2, 19.1, 5.8, -1.5, 10.1, stone, { plain: true, roof: stone, sides: i => i === 2 ? false : null }); const q = f.near; bar(f, -20.05, -0.9, 12.1, 9.75, 0.5, 0.12); bar(q, -20, -0.9, 12.1, ...STRING, 0.18); bar(q, -20, -0.9, 12.1, 9.05, 0.16, 0.1); bar(q, -20, -0.9, 12.1, 1.9, 0.2, 0.1); bar(q, -20, -0.9, 12.1, -1.5, 2.3, 0.12, brown);
  arcade(f, -12.05, -1.2, 12.1, 7, [0, 2, 4, 6], 0.82); for (const x of [-11.25, -8.15, -5.05, -2.05]) f.open(x, 7.35, 12.1, 2.13, 1.5, lights, { m: 0.17, proud: 0.07 });
  f.open(-15.8, 0.3, 12.1, 2.7, 4.75, lights, { rise: 1.35, m: 0.62, proud: 0.32 }); q.open(-15.8, 0.35, 12.44, 2.5, 2.75, door, { m: 0.06, proud: 0.03 }); q.box(-15.8, 12.5, 2.8, 0.16, 3.12, 3.34, lime, { plain: true }); for (const t of [-1, 1]) q.cyl(-15.8 + t * 1.6, 12.56, 0.16, 0.35, 3.6, brown, { n: 8 }); q.box(-15.8, 13, 4, 1.8, -1, 0.32, brown, { plain: true });
  f.at(-20, 9.2, -90).open(0, 3, 0, 1, 3, glass, { rise: 0.6, m: 0.2, proud: 0.1 });

  // the two towers: rough stone to above the eaves, a limestone belfry, a spire with bands and crockets
  const oct = (r) => ngon(0, 0, r / Math.cos(Math.PI / 8), 8);
  for (const t of [-1, 1]) { // -1: Elm Street, 1: the lawn, with the clock
    const T = f.at(-19.7, t < 0 ? -8.15 : 4.6, t < 0 ? 180 : 0), m = T.near, side = t < 0 ? -1 : 1; // front +z; `side` is where the nave lies
    T.prism(oct(2), -1.5, 18.4, stone, { plain: true, top: false }); T.prism(oct(1.94), 18.4, 23.9, lime, { plain: true });
    for (const [y, h, o, u] of [[-1.5, 2.35, 0.14, brown], [...STRING, 0.2, lime], [...CORNICE, 0.18, carved], [14.3, 0.2, 0.28, lime], [18.2, 0.35, 0.16, lime], [23.65, 0.35, 0.2, lime]]) m.band(oct(2), y, h, o, u, { slope: 0.1 });
    T.spire(oct(2.14), 23.98, 31.7, tan); const r = y => 2.14 * (31.7 - y) / 7.72; for (const y of [25.4, 27, 28.6]) m.band(oct(r(y)), y, 0.12, 0.05, tan);
    for (let i = 0; i < 8; i++) { const v = T.at(0, 0, i * 45); v.open(0, 19.35, 1.94, 0.72, 3.5, louvre, { rise: 0.6, m: 0.17, proud: 0.1 }); v.near.box(0, 2.06, 0.13, 0.08, 19.35, 22.6, lime, { plain: true }); v.near.box(0, 2.06, 0.76, 0.06, 21, 21.18, lime, { plain: true }); for (let j = 0; j < 5; j++) { const y = 24.6 + j * 1.25; m.at(0, 0, i * 45 + 22.5).box(0, r(y) / Math.cos(Math.PI / 8), 0.16, 0.22, y - 0.05, y + 0.17, tan, { plain: true, sides: j => j === 2 ? false : null }); } }
    m.lathe(0, 0, [[0.16, 31.2], [0.13, 31.7], [0.34, 32], [0.14, 32.25], [0.26, 32.65], [0.08, 32.9], [0, 33.5]], tan, { n: 8 });
    for (const a of [0, -45 * side, -90 * side]) { const v = T.at(0, 0, a); slit(v, 2, 7.6, 1.8); if (a || t < 0) slit(v, 2, 15.2, 1.6); }
    const X = side * 2.2; T.box(X, 1.42, 1.1, 1.1, -1.5, 21.2, stone, { plain: true, top: false }); T.loft(rect(X, 1.42, 1.25, 1.25), 21.2, rect(X, 1.42, 0.12, 0.12), 23.3, brown, { top: true }); for (const [y, h, o, u] of [[...STRING, 0.16, lime], [...CORNICE, 0.14, carved], [18.2, 0.35, 0.1, lime], [21, 0.24, 0.08, lime]]) m.band(rect(X, 1.42, 1.1, 1.1), y, h, o, u); m.ball(X, 1.42, 23.4, 0.16, brown, { n: 6, m: 4 });
    if (t > 0) { T.at(0, 2.02).box(0, 0.12, 1.5, 0.24, 14.9, 17, lime, { plain: true }); T.at(0, 2.14, 90).gable(0, 0, 0.4, 1.6, 17, 0.95, brown, { ov: 0.1, ends: lime }); T.open(0, 15.25, 2.26, 1.36, 1.36, clock, { m: 0.06, proud: 0.05 }); }
  }
  // brass handrails on both flights of steps, and paving from the street to the door beside the apse
  for (const [s, x, z] of [[N, 15.75, W + 0.55], [E, 0, 0.55]]) for (const t of [-1, 1]) { const n = s.near, X = x + t * 1.18, P = u => [-0.55 + 2.595 * u, z + 4.5 * (1 - u)], [a, A] = P(0.1), [b, B] = P(1); for (const u of [0.13, 0.55, 0.97]) { const [y, Z] = P(u); n.box(X, Z, 0.045, 0.045, y - 1, y, brass, { plain: true, top: false }); }
    for (const o of [-0.03, 0.03]) n.face([[X + o, a - 0.05, A], [X + o, b - 0.05, B], [X + o, b, B], [X + o, a, A]], brass, { flags: TRIM, out: [o, 0, 0] }); n.face([[X - 0.03, a, A], [X + 0.03, a, A], [X + 0.03, b, B], [X - 0.03, b, B]], brass, { flags: TRIM, out: [0, 1, 0.5] }); }
  f.pave([[12.9, -12.2], [20.9, -12.2], [20.9, -9.5], [12.9, -9.5]]);
  // the gate between the chapel and Durfee Hall: a pointed arch in a stepped wall, its iron leaves folded back
  const G = f.at(-23.35, -9.2, 180), g = G.near; G.arches([-1.75, 0.3], [1.75, 0.3], -1.5, 4.75, stone, { w: 2, spring: 4, rise: 1.35, depth: 0.6, trim: brown }); G.cap(rect(0, 0, 3.5, 0.6), 4.75, brown); G.box(0, 0, 2, 0.6, 4.75, 5.35, stone, { plain: true, roof: brown }); G.box(0, 0, 0.8, 0.6, 5.35, 5.9, stone, { plain: true, roof: brown }); G.box(2, 0, 0.54, 0.5, -1.5, 4.7, stone, { plain: true, roof: brown }); // (the last closes it against Durfee's wall)
  for (const t of [-1, 1]) { g.box(t * 1.42, 0.36, 0.5, 0.12, -1.5, 2.5, brown, { plain: true }); for (let i = 0; i < 6; i++) g.box(t * 0.93, -0.4 - i * 0.17, 0.03, 0.03, 0, 2.6, iron, { plain: true }); for (const y of [0.2, 1.4, 2.5]) g.box(t * 0.93, -0.83, 0.04, 0.95, y, y + 0.05, iron, { plain: true }); }
  // the low wall along the pavement, with ways through at the doors
  for (const [a, b, e] of [[[-14.1, -14.1], [19.4, -14.1], 0], [[19.4, -14.1], [19.4, -12.6], 1], [[19.4, -9.1], [19.4, -3.3], 0]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), w = f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI); w.box(e * 0.18, 0, L + 0.36 - e * 0.36, 0.36, -2.5, 0.05, stone, { plain: true, top: false }); w.box(e * 0.25, 0, L + 0.5 - e * 0.5, 0.5, 0.05, 0.19, brown, { plain: true }); w.cap(rect(e * 0.25, 0, L + 0.5 - e * 0.5, 0.5), 0.05, brown, { up: false }); }
  for (const [x, z, w, d] of [[-7.6, -12.85, 11, 1.9], [6, -13.45, 11.5, 0.75], [18.4, -6.2, 1.3, 5.2]]) f.near.loft(rect(x, z, w, d), -0.6, rect(x, z, w - 0.3, d - 0.3), 0.16, leaf, { flags: PLAIN, top: true });
}
