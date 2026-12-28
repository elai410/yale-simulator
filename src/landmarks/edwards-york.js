// Jonathan Edwards on York Street, off photographs of August 2024 (and, next to Library Walk, one of 6 July 2023). Smooth faces hang a
// hand before the measured walls, so the scan's stock windows go under them; the measured roofs stay, but for the lumps in `cuts`.
//   the north part, z -38.5 to -13.7: granite with patches of brick, a stone balcony, a brick chimney, a gable over a canted turret bay
//   the middle and the south end, z -13.7 to 41.1: red-brown brick over a stone foot, six gables, the gate, a corner balcony
import { headAt } from '../landmark-kit.js';
import { archRing, balustrade, block, chimney, downpipe, ironGate, lead, onLand, place } from './college-parts.js';
import { gable } from './quad-fronts.js';

const JE = [-254.75, 174.77, -28.82], hole = (x, z, a = 0.3) => place(...JE)([[x - a, z - a], [x + a, z - a], [x + a, z + a], [x - a, z + a]]);
const NORTH = [hole(-50.4, -32.7), hole(-50.5, -25.1), hole(-50.5, -21.8), hole(-49.79, -18.62), hole(-48.31, -14.95, 0.1)]; // dormers and a roof the scan ran together
const SOUTH = [hole(-50.15, 6.57), hole(-49.99, 23.55), hole(-50.5, 30), hole(-50.7, 2.6), hole(-50.7, 19.8), hole(-50.30, -3.35, 0.1)];
export const cuts = [...NORTH, ...SOUTH];
export const name = 'Jonathan Edwards on York Street';

export function build(k) {
  const st = (o, win) => k.style('gothic', { wall: '#a99478', roof: '#7a807d', trim: '#cbbea2', doorCol: '#b06f38', base: null, crenel: 0, cornice: null, ...o, win: { w: 2, h: 5, sp: 9, sill: 1, type: win ?? 'none' } });
  const s = { stone: st({}), lime: st({ wall: '#cfc2a4', mat: 'ashlar' }), tudor: st({}, 'tudor'), leaded: st({}, 'arched'), oak: st({ wall: '#a5673a', mat: 'plain' }), brick: k.style('brickGothic', { wall: '#86665a', roof: '#7a807d', trim: '#d0c3a8', base: null, crenel: 0 }) };
  k.home(-300, 160); const J = k.at(...JE, 2); edwardsYork(J, s); edwardsMiddle(J, s);
}

// ---- used by both parts
const flat = (f, a, b, y0, y1, z, m) => f.wall([a, z], [b, z], y0, y1, m, { plain: true });
// A coped gable in the plane z, its peak at x = 0: a to its left, b to its right, the eaves yl and yr; stone below `split`, the wall above. back: how far its sides and roof run in.
function front(f, a, b, yl, yr, y, wall, s, { z = 0.14, back = 0, split = 1.03, foot = true } = {}) {
  const F = f.k.F, n = f.near; f.face([[0, y, z], [-a, yl, z], [-a, split, z], [b, split, z], [b, yr, z]], wall, { out: [0, 0, 1] }); if (foot) flat(f, -a, b, -1.5, split, z, s.stone);
  for (const [t, e, h] of [[-1, a, yl], [1, b, yr]]) {
    const u0 = foot ? -1.5 : split; f.face([[t * e, u0, z], [t * e, h, z], [t * e, h, -back], [t * e, u0, -back]], wall, { out: [t, 0, 0] }); if (back) f.face([[t * e, h, z], [0, y, z], [0, y, -back], [t * e, h, -back]], s.stone, { flags: F.ROOF, out: [t, 1, 0] });
    const u = (y - h) / e, C = [[t * (e + 0.1), h - 0.1 * u + 0.1], [0, y + 0.12], [0, y - 0.14], [t * (e - 0.1), h + 0.1 * u - 0.2]].map(p => [...p, z + 0.08]), D = C.slice(0, 2).map(p => [p[0], p[1], z - 0.3]);
    n.face(C, s.lime, { flags: F.TRIM, out: [0, 0, 1] }); n.face([C[0], C[1], D[1], D[0]], s.lime, { flags: F.TRIM, out: [t, 1, 0] });
  }
  if (back) f.face([[-a, yl, -back], [0, y, -back], [b, yr, -back]], s.stone, { flags: F.ROOF, out: [0, 0, -1] });
}
// Pale corner stones, long and short by turns: from the corner x inwards (t: which way)
const quoins = (f, x, t, y0, y1, z, m, step = 0.8) => { for (let i = 0, y = y0; y + 0.4 <= y1 + 0.01; i++, y += step) { const w = i % 2 ? 0.34 : 0.62; flat(f.near, Math.min(x, x + t * w), Math.max(x, x + t * w), y, y + 0.42, z + 0.012, m); } };
// A small slate-hung dormer with a flat hipped top, its front at z
function dormer(f, x, z, s, w = 1.25, y0 = 9.7, y1 = 11.35) {
  const F = f.k.F, a = w / 2, d = 2.2, R = { flags: F.ROOF }; f.face([[x - a, y0, z], [x + a, y0, z], [x + a, y1, z], [x - a, y1, z]], s.stone, { ...R, out: [0, 0, 1] });
  for (const t of [-1, 1]) f.face([[x + t * a, y0, z], [x + t * a, y1, z], [x + t * a, y1, z - d], [x + t * a, y0, z - d]], s.stone, { ...R, out: [t, 0, 0] });
  const e = a + 0.12; f.face([[x - e, y1, z + 0.12], [x + e, y1, z + 0.12], [x + e * 0.6, y1 + 0.3, z - 0.5], [x - e * 0.6, y1 + 0.3, z - 0.5]], s.stone, { ...R, out: [0, 1, 1] }); f.face([[x - e * 0.6, y1 + 0.3, z - 0.5], [x + e * 0.6, y1 + 0.3, z - 0.5], [x + e * 0.6, y1 + 0.3, z - d - 0.4], [x - e * 0.6, y1 + 0.3, z - d - 0.4]], s.stone, { ...R, out: [0, 1, 0] });
  for (const t of [-1, 1]) f.face([[x + t * e, y1, z + 0.12], [x + t * e * 0.6, y1 + 0.3, z - 0.5], [x + t * e * 0.6, y1 + 0.3, z - d], [x + t * e, y1, z - d]], s.stone, { ...R, out: [t, 1, 0] });
  f.near.open(x, y1 - 1.18, z, w - 0.3, 1.05, s.tudor, { m: 0.09 });
}
// A stretch of the main roof from its eave (y, z) up to the ridge, with its gutter
function slope(f, a, b, y, z, s) { f.face([[a, y, z], [b, y, z], [b, 15.74, -5.2], [a, 15.74, -5.2]], s.stone, { flags: f.k.F.ROOF, out: [0, 1, 1] }); f.near.box((a + b) / 2, z - 0.05, b - a, 0.16, y - 0.14, y + 0.03, lead(f.k), { flags: f.k.F.TRIM }); }
// A stretch of wall that rises past the eave to y, under a flatter roof of its own; rz: where the ridge lies
function raise(f, a, b, y, z, rz, wall, s) {
  flat(f, a, b, 9.2, y, z, wall); f.face([[a, y, z + 0.2], [b, y, z + 0.2], [b, 15.76, rz], [a, 15.76, rz]], s.stone, { flags: f.k.F.ROOF, out: [0, 1, 1] }); for (const [x, t] of [[a, -1], [b, 1]]) f.face([[x, 9.2, z], [x, y, z], [x, 15.76, rz]], s.stone, { flags: f.k.F.ROOF, out: [t, 0, 0] });
  block(f.near, (a + b) / 2, z + 0.14, b - a, 0.14, y - 0.14, y + 0.02, lead(f.k), 'fu');
}
// The gable end of the wing, alike on Library Walk and at the south: two rows of paired lights, four lights under an arch with a checkered
// head, stepped corner buttresses. t: 1 as seen from the south, -1 mirrored
function wingEnd(f, a, b, yl, yr, t, wall, s) {
  const { stone, lime, tudor, leaded, brick } = s, n = f.near, z = 0.2; front(f, a, b, yl, yr, 15.78, wall, s, { z, split: 1.45 }); n.box((b - a) / 2, z + 0.03, a + b, 0.12, 1.3, 1.45, lime, { flags: f.k.F.TRIM });
  for (const x of [-1.7, 1.15]) { for (const [y, h] of [[1.62, 1.3], [4.6, 1.25], [7.25, 1.25]]) f.open(t * x, y, z, 1.2, h, tudor, { m: 0.18 }); archRing(n, t * x, z, 1.5, 3.3, 3.3, 0.42, 0.3, 0.03, wall === brick ? stone : lime, { jambs: false, n: 3 }); }
  for (const x of [-1.5, 1.2]) n.open(t * x, 10.15, z, 0.72, 1.05, leaded, { m: 0.16 }); const c = -0.17 * t; f.open(c, 10.1, z, 1.35, 0.95, tudor, { m: 0.16 });
  const P = [[-0.85, 11.2], [0.85, 11.2]]; for (let i = 4; i >= -4; i--) P.push([0.85 * Math.sin(i * Math.PI / 8), 12.35 + headAt(0.85 * Math.sin(i * Math.PI / 8), 0.85, 0.85)]); f.face(P.map(p => [c + p[0], p[1], z + 0.03]), lime, { out: [0, 0, 1] }); archRing(n, c, z, 1.7, 11.2, 12.35, 0.85, 0.2, 0.12, lime);
  n.open(c, 12.2, z + 0.03, 0.4, 0.75, leaded, { rise: 0.2, m: 0.06 }); for (let r = 0; r < 3; r++) for (let i = r % 2; i < 6; i += 2) block(n, c - 0.65 + i * 0.26, z + 0.045, 0.26, 0.02, 11.3 + r * 0.24, 11.54 + r * 0.24, brick, 'f'); // the checkers
  for (const x of [-a + 0.48, b - 0.48]) f.buttress(x, z, -1.5, 9.6, 0.9, 0.75, stone, { steps: [[1.4, 0.8], [4.9, 0.62], [8.3, 0.45], [9.6, 0.22]] });
}

// ---- The north part, from Library Walk to the big gable at z = -13.7
function edwardsYork(J, s) {
  const { stone, lime, tudor, leaded } = s, f = J.at(-51.35, 0, -90), brick = s.brick, n = f.near, z = 0.14, TRIM = { flags: f.k.F.TRIM };
  const face = (a, b, y0, y1, q, m) => f.wall([a, q], [b, q], y0, y1, m, { plain: true }), light = (x, y, w, h, q = z) => f.open(x, y, q, w, h, w < 0.8 ? leaded : tudor, { m: 0.14 });
  face(-38.45, -20.2, -1.5, 9.75, z, stone); f.wall([-38.45, -0.3], [-38.45, z], -1.5, 9.75, stone, { plain: true });
  raise(f, -33.9, -31.5, 11.05, z + 0.02, -4.55, stone, s); // the wall runs up into the roof over the balcony
  for (const [x0, x1, y0, y1] of [[-36.7, -35.8, 8.8, 9.05], [-33.9, -32.55, 8.55, 9.3], [-33.4, -32.2, 6, 6.4], [-35.65, -34.95, 6.4, 6.7], [-23, -21.4, 6.45, 7.2], [-22.4, -21.4, 8.6, 9.05], [-25.2, -24.7, 5.8, 7.2]]) face(x0, x1, y0, y1, z + 0.015, brick);
  // the gable, the chimney beside it and the turret bay before it
  { const g = f.at(-28.1, -0.1); gable(g, 2.55, 2.55, 11.35, 11.35, 14.2, 2.2, null, s); const patch = (a, b, y0, y1) => g.wall([a, 0.315], [b, 0.315], y0, y1, brick, { plain: true });
    for (const [a, b, y0, y1] of [[-1.1, 1.05, 11.65, 12.75], [-0.45, 0.45, 13, 13.4], [-2.05, -1.05, 10.05, 10.7], [1.05, 2.15, 10.2, 10.85]]) patch(a, b, y0, y1); light(-28.1, 10.05, 1.6, 1.15, 0.2);
    block(f, -30.8, 0.2, 1.7, 0.5, -1.5, 7.1, stone, 'flr'); block(f, -30.8, 0.2, 1.7, 0.5, 7.1, 12.4, brick, 'flrt'); chimney(J, -51.2, -30.8, 0.9, 1.65, 12, 15.2, brick, { top: brick });
    const r = [[-2.3, 0.2], [-1.6, 1.05], [1.6, 1.05], [2.3, 0.2]], low = r.map(([x, q]) => [x * 1.05, q + 0.09]), t = f.at(-27.8, 0), side = j => j === 3 ? false : null;
    t.prism(r, -1.5, 9.75, stone, { plain: true, sides: side }); t.prism(low, -1.5, 3.2, stone, { plain: true, sides: side }); t.near.band(low, 3.12, 0.16, 0.05, lime); t.near.band(r, 8.95, 0.14, 0.07, lime); t.near.band(r, 9.65, 0.14, 0.07, lime);
    for (const [y, h] of [[7.4, 1.35], [4.2, 1.55]]) t.open(0.1, y, 1.05, 1.3, h, tudor, { m: 0.14 }); for (const x of [-0.75, 1]) t.near.open(x, 0.25, 1.14, 0.6, 1.75, leaded, { m: 0.14 }); }
  for (const [y, h] of [[6.7, 1.3], [3.95, 1.45], [0.45, 1.55]]) light(-35.7, y, 0.5, h); for (const [y, h] of [[9.65, 1.15], [6.75, 1.25], [4.1, 1.3], [0.9, 1.1]]) light(-32.7, y, 1.75, h, y > 9 ? 0.16 : z);
  for (const [y, h] of [[7.1, 1.4], [4.35, 1.4]]) { light(-24.85, y, 1.2, h); light(-21.6, y, 1.85, h); } light(-21.9, 1.2, 1.85, 1.4); n.box(-19.55, z + 0.04, 11.7, 0.12, 3.95, 4.1, lime, TRIM);
  // two dormers, and a gable whose front is half behind a tree: only its rows of lights that show
  slope(f, -20.95, -13.7, 9.72, z + 0.2, s); for (const x of [-24.4, -21.3]) dormer(f, x, -0.3, s, 1.3, 9.9, 11.5);
  face(-20.2, -13.7, -1.5, 9.75, z, stone); front(f.at(-18.35, 0), 2.3, 2.3, 11.2, 11.2, 14.4, stone, s, { z: z + 0.02, back: 4.4, foot: false, split: 9 });
  for (const [y, h] of [[7.1, 1.4], [4.35, 1.4], [1.25, 1.35]]) light(-18.2, y, 2.6, h, z + 0.02);
  for (const [x0, x1, y0, y1] of [[-23.7, -22.8, 7, 8.2], [-23.6, -22.75, 4.4, 5.1], [-20, -13.75, 3, 3.75], [-20.1, -16.6, 6.05, 6.75], [-16.6, -15.2, 7.3, 8.4], [-16.6, -15.2, 4.6, 5.6], [-19.6, -17.1, 11.6, 12.5]]) face(x0, x1, y0, y1, z + 0.032, brick);
  downpipe(f, -20.45, z, 0, 9.55);
  wingEnd(J.at(-46.8, -38.5, 180), 4.55, 4.69, 9.5, 9.7, -1, stone, s); chimney(J, -47, -22.9, 1.1, 1.7, 12.8, 18.8, brick, { top: brick });
  // the balcony under the second-floor window
  n.box(-33.1, z + 0.3, 3.3, 0.6, 2.95, 3.12, lime, TRIM); n.box(-33.1, z + 0.52, 3.3, 0.16, 3.85, 4, lime, TRIM); for (let i = 0; i < 11; i++) block(n, -34.65 + i * 0.31, z + 0.52, 0.12, 0.12, 3.12, 3.85, lime); downpipe(f.at(-34.95, z), 0, 0, 0, 9.6);
}

// ---- The middle and the south end, from the big gable at z = -13.7 to the corner at z = 41.1
function edwardsMiddle(J, s) {
  const { stone, lime, tudor, leaded, oak, brick } = s, f = J.at(-52, 0, -90), n = f.near, z = 0.26, F = f.k.F, TRIM = { flags: F.TRIM }; // x here is the college's z
  const R4 = [7.1, 1.45], R3 = [4.4, 1.4], R2 = [1.28, 1.35], FOUR = 2.5, TWO = 1.1, rows = (x, w, list, q = z) => { for (const [y, h] of list) f.open(x, y, q, w, h, tudor, { m: 0.19 }); }, all = [R4, R3, R2];
  const course = (a, b, q, ys = [[3.95, 4.1], [0.95, 1.08]]) => { for (const [y0, y1] of ys) n.box((a + b) / 2, q + 0.03, b - a, 0.12, y0, y1, lime, TRIM); };
  // the long wall: brick, stone up to the ground-floor windows, more of it to the north
  flat(f, -5.3, 31.6, 4, 9.35, z, brick); flat(f, -5.3, 1.3, 2.75, 4, z, brick); flat(f, 1.3, 14.4, 1, 4, z, brick); flat(f, 17.5, 31.6, 1, 4, z, brick); flat(f, -5.3, 1.3, 1, 2.75, z, stone); flat(f, -5.3, 14.4, -1.5, 1, z, stone); flat(f, 17.5, 31.6, -1.5, 1, z, stone);
  slope(f, -5.3, 1.3, 9.35, 0.48, s); slope(f, 4.25, 10.6, 9.35, 0.48, s); slope(f, 21.4, 31.6, 9.35, 0.48, s); course(-5.3, 10.5, z); course(18.65, 31.6, z);
  for (const [x, w] of [[-3.95, 0.95], [-1, FOUR], [2.6, FOUR], [6.45, FOUR], [9.55, TWO], [23.65, FOUR], [27.65, FOUR], [30.75, 0.95]]) rows(x, w, all); rows(20.3, 1.85, [R4, R3]); // (the ground floor at 20.3 is behind a tree)
  for (const [a, b, y0, y1] of [[0.55, 1.25, 1.6, 2.2], [4.1, 4.95, 1.1, 1.8], [4.3, 4.9, 2.2, 2.75], [21.6, 22.2, 1.4, 2.1], [25.1, 26.2, 1.15, 1.75]]) flat(n, a, b, y0, y1, z + 0.012, stone);
  // three gables in the plane of the wall
  for (const [x, a, b, h, y, w] of [[-1, 2.3, 2.3, 11.35, 14.4, 1.55], [6.5, 2.25, 2.25, 11.5, 14.4, 1.55], [23.65, 2.25, 2.3, 11.65, 14.6, 2]]) {
    const g = f.at(x, 0); front(g, a, b, h, h, y, brick, s, { z: z + 0.03, back: 4.4, foot: false, split: 9.3 }); g.open(0, 10.15, z + 0.03, w, 1.2, tudor, { m: 0.17 }); quoins(g, -a, 1, 9.4, h - 0.2, z + 0.03, lime); quoins(g, b, -1, 9.4, h - 0.2, z + 0.03, lime); flat(n, x - 0.4, x + 0.4, 12.6, 12.85, z + 0.045, lime);
  }
  // between two of them four lights behind a balustrade; beside the gate three lights under a raised eave
  raise(f, 1.3, 4.25, 11.3, -0.55, -5.2, brick, s); f.open(2.75, 9.75, -0.55, 2.4, 1.2, tudor, { m: 0.17 }); block(f, 2.75, 0, 2.95, 1.1, 9.2, 9.42, lime, 'flrtu'); balustrade(f, [1.45, 0.42], [4.1, 0.42], 9.42, 0.72, lime, { gap: 0.36, th: 0.16 });
  raise(f, 18.6, 21.4, 11.5, z + 0.01, -5.2, brick, s); f.open(19.85, 10.15, z + 0.01, 1.5, 1.1, tudor, { m: 0.17 });
  for (const x of [-4.3, 9.6, 27.4, 30]) dormer(f, x, -0.4, s, x < 0 ? 1.15 : 1.25); for (const x of [10.3, 18.95, 26.05]) downpipe(f, x, z, 0, 9.25);
  { // the big gable north of them, a hand forward, half behind a tree: two rows of paired lights show, and the buttress at its corner
    const g = f.at(-9.5, 0), q = 0.74; front(g, 4.2, 4.2, 10.7, 10.7, 15.9, brick, s, { z: q, back: 5.2, split: 2.6 }); for (const x of [-0.95, 1.7]) for (const [y, h] of x < 0 ? all.slice(0, -1) : all) g.open(x, y, q, TWO + 0.05, h, tudor, { m: 0.19 }); g.near.box(0, q + 0.03, 8.4, 0.12, 0.95, 1.08, lime, TRIM);
    for (const [a, b, y0, y1] of [[2.6, 3.4, 5.9, 6.6], [-2.6, -1.8, 5.1, 6], [2.55, 3.4, 3.1, 4.2]]) flat(g.near, a, b, y0, y1, q + 0.012, stone); quoins(g, -4.2, 1, 2.8, 10.4, q, lime, 1.5); g.buttress(3.72, q, -1.5, 5.6, 0.9, 0.6, stone, { steps: [[1.1, 0.75], [5.6, 0.45]] });
  }
  { // the tall gable over the gate, with a blind arch and its window left of the way in
    const x = 14.6, q = 0.5, g = f.at(x, 0), a = 4.1, b = 4.05, way = onLand(J, -52, 15.96, -90), up = f.y - way.y, out = { out: [0, 0, 1] };
    front(g, a, b, 11.7, 11.8, 16.8, brick, s, { z: q, back: 5.4, split: 4, foot: false }); flat(f, x - a, 14.51, 1, 4, q, brick); flat(f, x - a, 14.51, -1.5, 1, q, stone); flat(f, 17.41, x + b, 1, 4, q, brick); flat(f, 17.41, x + b, -1.5, 1, q, stone);
    way.arches([-1.45, q], [1.45, q], -1.5, 4 + up, brick, { w: 2.6, spring: 3.5, rise: 1.65, depth: q + 0.02, back: false, trim: lime }); archRing(way.near, 0, q, 2.62, -0.4, 2, 1.67, 0.26, 0.12, lime); ironGate(way, 2.6, 2.2, -0.12, { spring: 2.46, rise: 0.94 });
    const c = 13.05, sp = 2 - up, P = [[-0.95, -0.7], [0.95, -0.7]]; for (let i = 5; i >= -5; i--) { const p = 0.95 * Math.sin(i * Math.PI / 10); P.push([p, sp + headAt(p, 0.95, 1.4)]); }
    f.face(P.map(p => [c + p[0], p[1], q + 0.02]), lime, out); archRing(n, c, q, 1.92, -1, sp, 1.42, 0.26, 0.12, lime); f.open(c, 1.1, q + 0.03, 1.05, 1.4, tudor, { rise: 0.45, m: 0.1 }); flat(n, c - 0.6, c + 0.6, -0.3, 0.75, q + 0.035, brick);
    for (const t of [13.45, 16.1]) { rows(t, TWO, [R4, R3], q); f.open(t, 10.7, q, 0.95, 1.25, tudor, { m: 0.17 }); } course(x - a, x + b, q, [[6.86, 7]]);
    for (const [t, e] of [[-1, a], [1, b]]) quoins(g, t * e, -t, 9, 11.6, q, lime); n.box(x, q + 0.02, 7.2, 0.08, 12.3, 12.45, lime, TRIM); n.open(x, 13.35, q, 0.32, 1.3, leaded, { rise: 0.25, m: 0.15 }); f.buttress(11.2, q, -1.5, 8.6, 0.95, 0.6, stone, { steps: [[1, 0.8], [4.8, 0.55], [8.6, 0.25]] });
  }
  { // the south gable: its left half is behind a tree, only the ground-floor window shows there; a door under a stone panel
    const g = f.at(35.4, 0), q = 0.6, m = g.near; front(g, 3.92, 3.92, 11, 11, 15.8, brick, s, { z: q, back: 5.2 }); course(31.5, 39.3, q, [[3.95, 4.1]]); course(31.5, 35.9, q, [[0.95, 1.08]]); quoins(g, 3.92, -1, 4.6, 10.6, q, lime, 1.5); quoins(g, 3.92, -1, 1.2, 3.7, q, stone);
    for (const [y, h] of [[10.35, 1.2], R4, R3]) g.open(1.4, y, q, TWO, h, tudor, { m: 0.19 }); m.open(0, 12.7, q, 0.24, 0.95, leaded, { m: 0.14 }); g.open(-1.5, 1.28, q, 1.7, 1.3, tudor, { m: 0.19 });
    m.open(1.3, 2.1, q, 1.15, 0.5, tudor, { m: 0.18 }); m.box(1.3, q + 0.08, 1.95, 0.22, 1.6, 1.76, lime, TRIM); m.open(1.3, -0.9, q, 1, 2.35, leaded, { m: 0.16, proud: 0.08 }); block(m, 2.32, q + 0.06, 0.72, 0.1, -0.9, 1.45, oak, 'flrt'); // (its leaf of oak stands open)
    flat(m, -3.9, -2.6, 1.6, 2.1, q + 0.012, stone); flat(m, 2.75, 3.9, 1.05, 1.3, q + 0.012, stone);
  }
  { // the corner: the wall set back, a storey before it that carries a balcony with a stone balustrade
    const q = -1.22, x0 = 39.3, x1 = 41.24, y = 3.75; flat(f, x0, x1, y, 10.8, q, brick); for (const [a, b] of [[10, 10.25], [7.3, 7.6]]) flat(n, x0, x1, a, b, q + 0.012, lime);
    block(f, (x0 + 41.1) / 2, -0.5, 1.8, 1.8, 1, y, brick, 'frt'); block(f, (x0 + 41.1) / 2, -0.5, 1.8, 1.8, -1.5, 1, stone, 'fr'); quoins(f, 41.1, -1, 1.1, 3.6, 0.4, stone); n.box((x0 + 41.15) / 2, -0.45, 1.95, 1.9, y - 0.16, y + 0.04, lime, TRIM);
    balustrade(f, [x0 + 0.1, 0.3], [40.98, 0.3], y, 0.75, lime, { gap: 0.32, th: 0.16 }); balustrade(f, [40.98, 0.3], [40.98, -1.3], y, 0.75, lime, { gap: 0.32, th: 0.16, ends: false });
    f.open(40.1, 1.15, 0.4, 0.62, 1.4, leaded, { m: 0.2 }); downpipe(f, x0 + 0.2, q, y, 10.6); downpipe(f, x0 + 0.14, 0.4, -0.5, y - 0.15); f.at(x0 + 0.03, -0.45, 90).near.open(0, y + 0.1, 0, 0.75, 1.85, leaded, { m: 0.16 });
  }
  wingEnd(J.at(-46.82, 41.1), 3.82, 4.5, 10.8, 9.7, 1, brick, s); for (const [x, y] of [[-14, 18.8], [-2.7, 18.8], [6.6, 18.8], [19.2, 18.8], [27.2, 18.8]]) chimney(J, -46.7, x, 1.1, 1.6, y - 6, y, brick, { top: brick });
}
