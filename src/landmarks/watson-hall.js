// Arthur K. Watson Hall, 51 Prospect Street (Cady, Berg and See, 1895), home of Computer Science: red brick in the Romanesque manner. A front
// block with corner piers, tall arched bays, lancets and a row of little arches under the parapet; behind it a plainer wing. Modelled on photographs
// of 2008 to 2024. The rear half of the north side is on none of them: it has the wing's bands and plain windows only.
import { offset, rect } from '../landmark-kit.js';
import { archRing, lamp } from './college-parts.js';

export const name = 'Arthur K. Watson Hall';
export const replaces = ['w217270615'];

export function build(k) {
  const F = k.F, P = { plain: true }, U = { plain: true, top: false }, T = { flags: F.TRIM };
  const own = (o, win, more) => k.style('brownBrick', { wall: '#a5634f', mat: 'brick', trim: '#a88777', roof: '#8d8780', glass: '#46515d', parapet: 0, ...o, ...more, win: { type: 'none', w: 1, h: 2, sp: 9, sill: 1, ...win } });
  const brick = own(), stone = own({ wall: '#a88777', mat: 'plain' }), red = own({ wall: '#98594a', mat: 'plain', trim: '#98594a' }), ring = own({ trim: '#b8705a' }), panel = own({ wall: '#ab644e' }), wood = { trim: '#85634c' }, pane = own(wood, { type: 'ribbon' }), blue = own({ wall: '#8f9290', mat: 'plain', trim: '#9b9d99', roof: '#9b9d99' }), shade = own({ wall: '#84493b', trim: '#84493b' }), ivy = own({ wall: '#56683f', mat: 'plain', roof: '#56683f' }), navy = own({ wall: '#26395c', mat: 'plain', trim: '#26395c' }), door = own({ trim: '#3a3632', glass: '#2f3840' }, { type: 'curtain_wall', w: 0.75, h: 2.6, sp: 0.75, sill: 0 }), post = own({ wall: '#2f3a34', mat: 'plain' });
  const row = own({ trim: '#74493b', glass: '#543a33' }, { type: 'arched', w: 0.4, h: 0.85, sp: 0.62, sill: 0.12 }, { floorH: 1.3 });
  const sash = (h, sill, w = 1.25) => own(wood, { type: 'sash', w, h, sp: 3, sill }, { floorH: 20 }); // one storey's windows in a strip of wall

  // b: the building's middle, +x to the back, +z south. Heights are counted from the doorstep, 2.4 m over the lowest land; G is under all of it
  k.home(213, -287); const b = k.at(213.54, -288.03, -11.85, -0.4), G = -4, TOP = 17.95, X0 = -20, X1 = -6.8, X2 = 14.05, X3 = 20, Z = 12.2, M = 9.55, R = 0.3, a = X0 + 2.7, c = X1 - 2.7;
  const front = [[X0, -Z], [X0, -M], [X0 + R, -M], [X0 + R, M], [X0, M], [X0, Z], [a, Z], [a, Z - R], [c, Z - R], [c, Z], [X1, Z], [X1, -Z], [c, -Z], [c, R - Z], [a, R - Z], [a, -Z]];
  const wing = rect((X1 + X2) / 2, 0.45, X2 - X1, 19.3), end = rect((X2 + X3) / 2, 0.45, X3 - X2, 19.6);

  // A tall bay: three windows over each other in one round-headed recess, brick panels between them
  const bay = (f, x, w, g, isDoor) => { const n = f.near; f.box(x, -0.33, w, 0.1, 1.2, 10.3, panel, { ...U, sides: j => j ? false : null }); archRing(n, x, 0, w, 1.25, 8.55, w / 2, 0.24, 0.07, ring);
    for (const [y, h] of isDoor ? [[4.35, 2.45]] : [[1.35, 1.85], [4.35, 2.45]]) { f.open(x, y, -0.27, g, h, pane, { m: 0.1 }); const t = y > 4 ? 0.4 : 0.64; n.box(x, -0.19, g, 0.07, y + h * t, y + h * t + 0.1, pane, T); n.box(x, -0.19, 0.09, 0.06, y, y + h * t, pane, T); }
    f.open(x, 7.95, -0.27, g, 0.55 + g / 2, pane, { rise: g / 2, m: 0.1 }); n.box(x, -0.19, 0.09, 0.06, 7.95, 8.45 + g / 2, pane, T); for (const y of [4.12, 7.72]) n.box(x, -0.18, g + 0.2, 0.18, y, y + 0.13, stone, T); };
  const lancet = (f, x) => { const n = f.near; f.open(x, 11.5, 0, 0.56, 2.7, pane, { rise: 0.28, m: 0.08 }); n.box(x, 0.08, 0.56, 0.07, 12.8, 12.89, pane, T); archRing(n, x, 0, 0.95, 11.05, 13.85, 0.475, 0.16, 0.08, ring); };
  // The recessed middle of a side of the front block: f stands on it, half as wide as h
  const middle = (f, h, bays, sp, lancets, arcade) => { const W = sp * bays.length / 2; for (const q of [-1, 1]) f.wall(q < 0 ? [-h, 0] : [W, 0], q < 0 ? [-W, 0] : [h, 0], 1.2, 10.3, brick, P);
    f.arches([-W, 0], [W, 0], 1.2, 10.3, brick, { n: bays.length, w: 2.35, spring: 7.35, depth: 0.28, back: false }); for (const x of bays) bay(f, x, 2.35, 1.72, f === w && !x); for (const x of lancets) lancet(f, x); if (arcade) f.wall([-h, 0.03], [h, 0.03], 15.2, 16.6, row, { bays: arcade }); };

  const gap = j => [2, 7, 13].includes(j) ? false : P; // the three middles are made of arches below
  b.prism(offset(front, 0.12), G, 1.2, brick, P); b.prism(front, 1.2, 10.3, brick, { top: false, sides: gap }); b.prism(front, 10.3, TOP, brick, U);
  const w = b.at(X0 + R, 0, -90), s = b.at((a + c) / 2, Z - R, 0), n = b.at((a + c) / 2, R - Z, 180), six = [0, 1, 2, 3, 4, 5].map(i => (i - 2.5) * 1.25);
  middle(w, M, [-7.2, -3.6, 0, 3.6, 7.2], 3.6, [-7.2, -3.6, 0, 3.6, 7.2].flatMap(x => [x - 0.6, x + 0.6]), 31); middle(s, 3.9, [-1.56, 1.56], 3.12, six, 12); middle(n, 3.9, [-1.56, 1.56], 3.12, six, 0);
  for (const x of six) n.open(x, 15.3, 0, 0.82, 1.05, pane, { m: 0.07 }); for (const x of [-1.56, 1.56]) n.open(x, -1.9, 0.14, 1.5, 1.05, pane, { m: 0.06 }); // small square windows on the north side where the others have little arches, and two at its foot

  // The wing: a strip of wall to each storey, square windows; its last two bays, and the back, have arches again
  const S1 = sash(1.85, 0.15), S2 = sash(2.45, 0.75), S3 = sash(1.25, 0.6), S4 = sash(2.5, 0.9), LOW = own(wood, { type: 'sash', w: 1.3, h: 2, sp: 3, sill: 1.35 }, { floorH: 20 });
  const strips = [[1.2, 3.6, S1], [3.6, 7.35, S2], [7.35, 10.3, S3]];
  b.prism(wing, G, 1.2, brick, U); b.prism(offset(end, 0.12), G, 1.2, brick, { ...P, sides: j => j === 1 ? false : null }); b.wall([X3 + 0.12, 10.37], [X3 + 0.12, -9.47], G, 1.2, LOW, { bays: 6, foot: G });
  for (const q of [1, -1]) { const at = (x0, x1, z, y0, y1, st, o) => b.wall(q > 0 ? [x0, z] : [x1, z], q > 0 ? [x1, z] : [x0, z], y0, y1, st, o), z = q > 0 ? 10.1 : -9.2; for (const [y0, y1, st] of [...strips, [10.3, 14.6, S4]]) at(X1, X2, z, y0, y1, st, { bays: 7 }); at(X1, X2, z, 14.6, TOP, brick, P); }
  const lune = (f, x) => { f.open(x, 15.05, 0, 1.35, 0.8, pane, { rise: 0.675, m: 0.09 }); }, sides = [[b.at((X2 + X3) / 2, 10.25), 5.95, 2, 2.975], [b.at((X2 + X3) / 2, -9.35, 180), 5.95, 2, 2.975], [b.at(X3, 0.45, 90), 19.6, 5, 3.07]];
  for (const [f, L, N, sp] of sides) { const h = L / 2, W = Math.min(h, N * sp / 2), xs = Array.from({ length: N }, (_, i) => (i - (N - 1) / 2) * sp); if (W < h) for (const q of [-1, 1]) f.wall(q < 0 ? [-h, 0] : [W, 0], q < 0 ? [-W, 0] : [h, 0], 1.2, 10.3, brick, P);
    f.arches([-W, 0], [W, 0], 1.2, 10.3, brick, { n: N, w: 1.85, spring: 7.35, depth: 0.28, back: false }); f.wall([-h, 0], [h, 0], 10.3, TOP, brick, P);
    for (const x of xs) { bay(f, x, 1.85, 1.25); lune(f, x); if (N > 2) for (const q of [-0.54, 0.54]) { f.open(x + q, 11.5, 0, 0.62, 2.5, pane, { m: 0.08 }); f.near.box(x + q, 0.08, 0.62, 0.07, 12.6, 12.69, pane, T); } else { f.open(x, 11.5, 0, 1.25, 2.5, pane, { m: 0.1 }); f.near.box(x, 0.08, 1.25, 0.07, 12.6, 12.69, pane, T); } } }
  for (const [z0, z1] of [[10.05, 10.25], [-9.35, -9.15]]) b.face([[X2, 1.2, z0], [X2, 1.2, z1], [X2, TOP, z1], [X2, TOP, z0]], brick, { out: [-1, 0, 0] }); // the last bays stand a little forward
  const south = b.at((X1 + X2) / 2, 10.1); for (let i = 0; i < 7; i++) lune(south, (i - 3) * (X2 - X1) / 7);

  // Stone courses, the brick teeth under them, the coping; roof, and the two brick housings on it
  const N = b.near, teeth = (f, x0, x1, y) => { const m = Math.round((x1 - x0) / 0.62), st = (x1 - x0) / m; f.face([[x0, y, 0.02], [x1, y, 0.02], [x1, y + 0.4, 0.02], [x0, y + 0.4, 0.02]], shade, { ...T, out: [0, 0, 1] }); for (let i = 0; i < m; i++) { const x = x0 + (i + 0.5) * st; f.face([[x - 0.17, y, 0.1], [x + 0.17, y, 0.1], [x + 0.17, y + 0.32, 0.1], [x - 0.17, y + 0.32, 0.1]], brick, { out: [0, 0, 1] }); f.face([[x - 0.17, y, 0], [x + 0.17, y, 0], [x + 0.17, y, 0.1], [x - 0.17, y, 0.1]], brick, { ...T, out: [0, -1, 0] }); for (const q of [-1, 1]) f.face([[x + q * 0.17, y, 0], [x + q * 0.17, y, 0.1], [x + q * 0.17, y + 0.32, 0.1], [x + q * 0.17, y + 0.32, 0]], brick, { ...T, out: [q, 0, 0] }); } };
  for (const r of [front, wing, end]) { N.band(r, 10.85, 0.2, 0.14, stone, { slope: 0.05 }); N.band(r, 16.6, 0.2, 0.1, brick); N.band(r, 16.85, 0.2, 0.18, stone, { slope: 0.05 }); N.band(r, TOP, 0.25, 0.12, stone); }
  N.band(front, 15.05, 0.14, 0.09, stone); for (const r of [wing, end]) N.band(r, 14.75, 0.2, 0.14, stone, { slope: 0.05 }); for (const r of [front, end]) N.band(offset(r, 0.12), 0.75, 0.4, 0.1, stone, { slope: 0.1 });
  teeth(w.near, -M, M, 10.45); for (const f of [s, n]) teeth(f.near, -3.9, 3.9, 10.45); for (const [f, L] of sides) for (const y of [10.45, 14.38]) teeth(f.near, -L / 2, L / 2, y); for (const y of [10.45, 14.38]) teeth(south.near, -(X2 - X1) / 2, (X2 - X1) / 2, y);
  for (const r of [front, wing, end]) { b.cap(r, 17.7, brick); b.parapet(r, TOP, 0.25, stone); }
  for (const x of [(X0 + a) / 2, (c + X1) / 2]) for (const q of [-1, 1]) { b.box(x, q * (Z - 1.32), 2.7, 2.65, 17.7, 18.35, brick, P); N.band(rect(x, q * (Z - 1.32), 2.7, 2.65), 18.35, 0.2, 0.12, stone); b.cap(rect(x, q * (Z - 1.32), 2.7, 2.65), 18.55, stone); }
  for (const r of [rect(-8.2, 0.05, 6.4, 13.9), rect(4, 0.75, 18, 6.6)]) { const y = r[0][0] < -10 ? 23 : 21.1; b.prism(r, 17.7, y, brick, P); N.band(r, y - 0.2, 0.2, 0.1, stone); }

  // The door: a round arch in rings between two brick piers with a lamp and a stone tablet on each, red sandstone over it
  const e = b.at(X0 + 0.02, 0, -90), m = e.near; e.box(0, 0.1, 3.2, 1.1, -0.2, 4.2, red, P); m.band(rect(0, 0.1, 3.2, 1.1), 4.05, 0.26, 0.1, red, { slope: 0.08 }); e.open(0, 0, 0.66, 1.5, 2.65, door, { rise: 0.75, m: 0.05 }); archRing(m, 0, 0.66, 1.6, 0, 1.9, 0.8, 0.2, 0.07, ring); archRing(m, 0, 0.66, 2, 0, 1.9, 1, 0.22, 0.13, ring);
  for (const x of [-1.77, 1.77]) { e.lathe(x, 0.6, [[0.52, -0.2], [0.52, 4.65]], brick, { n: 8, from: 22.5, to: 382.5 }); m.lathe(x, 0.6, [[0.6, 4.6], [0.6, 4.85], [0.12, 5.1]], stone, { n: 8, from: 22.5, to: 382.5, ...T }); m.lathe(x, 0.6, [[0.62, -0.2], [0.62, 0.22], [0.52, 0.32]], stone, { n: 8, from: 22.5, to: 382.5, ...T });
    m.box(x, 1.16, 0.34, 0.16, 2.2, 2.7, lamp(k), { plain: true, flags: F.GLOW }); m.box(x, 1.1, 0.46, 0.08, 0.85, 1.35, blue, P); }
  m.box(10.9, 0.04, 0.5, 0.06, 1.7, 2.3, navy, P); // where Yale's blue sign hangs

  // The terrace: six steps between two bluestone blocks, low planted beds beside them, higher walls at the ends
  e.box(0, 1.35, 6, 2.5, G, 0, blue, P); e.at(0, 2.6, 0, -0.87).steps(0, 0, 5.6, 6, blue, { rise: 0.145 });
  for (const q of [-1, 1]) { e.box(q * 4.4, 2.35, 3.1, 4.5, G, 0.05, blue, P); m.lathe(q * 4.4, 2.6, [[1.05, 0.05], [1.05, 0.2], [0.85, 0.24], [0, 0.24]], blue, { n: 16 }); m.box(q * 4.4, 2.6, 0.2, 0.2, 0.2, 0.75, post, P); m.box(q * 4.4, 2.6, 1.2, 0.5, 1.02, 1.07, post, P); for (const u of [-1, 1]) m.face([[q * 4.4 + u * 0.08, 0.6, 2.6], [q * 4.4 + u * 0.14, 0.6, 2.6], [q * 4.4 + u * 0.52, 1.02, 2.6], [q * 4.4 + u * 0.46, 1.02, 2.6]], post, { ...T, out: [0, 0, 1] });
    e.box(q * 7.8, 2.2, 3.7, 4.2, G, -0.45, blue, { ...P, roof: ivy }); m.box(q * 7.8, 4.2, 3.7, 0.3, -0.45, -0.35, blue, P); e.box(q * 10.95, 2.35, 2.6, 4.5, G, 0.05, blue, P); }
}
