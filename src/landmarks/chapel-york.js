// The Yale Repertory Theatre, at the corner of Chapel and York Streets since 1968: Calvary Baptist Church, 1871, in orange brick with brown
// stone caps. A square belfry on the corner, a slate steeple on the other side, a great window between them, and red doors everywhere.
import { headAt, offset, rect } from '../landmark-kit.js';
import { hood, ledge, plate, rail, slab, stuff, text } from './arts-parts.js';

export const name = 'Yale Repertory Theatre';
export const replaces = ['w142280415'];
// What stands round the crossing. Seen in photographs: 1118 and 1130 Chapel beside Rudolph Hall, and 149 York;
// the others wear the plain brick and shopfronts of the street.
const flat = { base: null, cornice: null, crenel: 0, door: 0, eave: 0, parapet: 0.6 }, win = (type, w, h, sp, sill = 0.8) => ({ type, w, h, sp, sill }), shop = { ...flat, ground: 'storefront', first: 4.1 };
export const styles = {
  w224889713: ['brownBrick', { ...shop, wall: '#a87a5e', trim: '#e6dfcf', win: win('arched', 1.1, 2, 2.15), floorH: 3.55, cornice: { h: 1.2, col: '#41544a' } }], w224889711: ['brownBrick', { ...shop, wall: '#ab774f', trim: '#6b7768', win: win('sash', 1.5, 1.9, 2.9), floorH: 3.3, cornice: { h: 0.9, col: '#4d5a50' } }],
  m6322: ['brownBrick', { ...shop, wall: '#9d6a52' }], w197463719: ['glassy', { ...flat, wall: '#8f8a83', trim: '#6c6f72' }],
  w224973121: ['brownBrick', { ...shop, wall: '#8e6a55', first: 3.6 }], w224973111: ['brownBrick', { ...flat, wall: '#9b6650', trim: '#d9cfbd', win: win('sash', 1.1, 1.8, 2.7) }], m4843: ['brownBrick', { ...flat, wall: '#9b6650', trim: '#d9cfbd', win: win('sash', 1.1, 1.8, 2.7) }],
  w224973098: ['brownBrick', { ...shop, wall: '#a0664f', trim: '#e2dac9', win: win('sash', 1.1, 1.8, 2.5), floorH: 3.4, roofMat: 'slate', roof: '#6f6a68' }], w224973096: ['brownBrick', { ...shop, wall: '#96705a', first: 4.2 }], w224973101: ['brownBrick', { ...flat, wall: '#96705a' }], m4846: ['brownBrick', { ...flat, wall: '#8e6a55', win: { type: 'none' } }],
  w218538610: ['concrete', { ...flat, wall: '#a88760', mat: 'brick', trim: '#8f8472', glass: '#4d4a46', win: win('grid', 4.4, 6.5, 5.2, 0.3), floorH: 7.2, first: 4, ground: 'glass', back: { wall: '#8a5846', ground: undefined, win: { type: 'none' } } }],
  'm4883-3': ['brownBrick', { ...flat, wall: '#7a5442', trim: '#3f3a38', roof: '#6b6763', win: { type: 'none' }, base: { h: 1.6, col: '#d9d5cc' } }], // the low back of 149 York Street, seen from the yard of the Asian American Cultural Center
  m4886: ['brownBrick', { ...flat, wall: '#9b5c46', win: { type: 'none' }, roofMat: 'slate', roof: '#6d7785' }], m4897: ['brownBrick', { ...flat, wall: '#9b5c46', win: { type: 'none' } }],
};

export function build(k) {
  k.home(-350, 262);
  const f = k.at(-350.9, 264.82, -29, 1.4), F = k.F, TR = { flags: F.TRIM }, R = f.at(-0.45, -17.6, 180); // R: the front on Chapel Street, +x towards York Street
  const STONE = '#8c7a68', WHITE = '#e4dfd2';
  const brick = stuff(k, '#a5664f', { mat: 'brick', trim: STONE }), dkBrick = stuff(k, '#965642'), stone = stuff(k, STONE), block = stuff(k, '#84695c', { mat: 'ashlar', trim: STONE }), grey = stuff(k, '#8d7f7c'), tan = stuff(k, '#cdb184');
  const white = stuff(k, WHITE), red = stuff(k, '#a4302f'), dark = stuff(k, '#33323a'), iron = stuff(k, '#38373a'), step = stuff(k, '#cbc0ab');
  const roofed = (roof, roofMat) => stuff(k, roof, { roof, roofMat, trim: roof }), slate = roofed('#6d7785', 'slate'), silver = roofed('#c6cac9', 'metal');
  const glass = (type, o = {}) => stuff(k, WHITE, { glass: '#4c4650', trim: WHITE, doorCol: '#cfcbc0', ...o, win: { type } }), great = glass('tracery'), lancet = glass('lancet'), louvre = glass('louvre', { glass: '#3a3a40' });
  const poly = (g, p, z, s) => g.face(p.map(([x, y]) => [x, y, z]), s, { out: [0, 0, 1] }), front = { ...TR, top: false, sides: j => j === 2 ? false : null };

  // ---- the parts that come again and again
  // A pointed arch of stones, grey and tan in turn, t wide, round an opening w wide that springs at y and rises `rise`; `low` more stones run down each side.
  const stones = (g, x, y, w, rise, t, { proud = 0.13, n = 5, low = 1, h = 0.5 } = {}) => {
    const r = w / 2, C = (r * r + rise * rise) / (2 * r), a1 = Math.atan2(rise, C - r), a2 = Math.acos((C - r) / (C + t));
    for (const s of [-1, 1]) for (let i = -low; i < n; i++) {
      const at = (q, a, e) => e < 0 || i < 0 ? [x + s * (r + q - C), y + e * h] : [x + s * (r - C + q * Math.cos(a)), y + q * Math.sin(a)], S = (i + low + n) % 2 ? tan : grey;
      const [i0, i1, o0, o1] = [at(C, a1 * i / n, i), at(C, a1 * (i + 1) / n, i + 1), at(C + t, a2 * i / n, i), at(C + t, a2 * (i + 1) / n, i + 1)];
      g.face([[...i0, proud], [...i1, proud], [...o1, proud], [...o0, proud]], S, { ...TR, out: [0, 0, 1] }); g.face([[...o0, 0], [...o1, 0], [...o1, proud], [...o0, proud]], S, { ...TR, out: [s * (o1[1] - o0[1]), s * (o0[0] - o1[0]), 0] });
      if (i === -low) g.face([[...i0, 0], [...o0, 0], [...o0, proud], [...i0, proud]], S, { ...TR, out: [0, -1, 0] });
    }
  };
  const pointed = (x, y0, y, w, rise, n = 5) => [[x - w / 2, y0], [x + w / 2, y0], ...Array.from({ length: 2 * n + 1 }, (_, i) => { const u = w / 2 * Math.sin((0.5 - i / (2 * n)) * Math.PI); return [x + u, y + headAt(u, w / 2, rise)]; })];
  const rose = (g, x, y, z, r) => { poly(g, Array.from({ length: 12 }, (_, i) => [x + r * Math.cos(i * Math.PI / 6), y + r * Math.sin(i * Math.PI / 6)]), z + 0.02, dark); hood(g, x, y, z, r, r * 1.5, 0.07, tan, { from: 0, to: 360, n: 12, sides: 'out' }); }; // a round window with a ring of stone, on a white panel
  const doors = (g, x, y, z, w, h) => { for (const s of [-1, 1]) { const c = x + s * w / 4, a = w * 0.13; slab(g, c - w / 4 + 0.015, c + w / 4 - 0.015, y, y + h, z, 0.05, red, TR); poly(g, [[c - a, y + h * 0.42], [c + a, y + h * 0.42], [c + a, y + h * 0.9], [c - a, y + h * 0.9]], z + 0.07, dark); } };
  const coping = (g, a, y, Y, h, d, s) => { for (const t of [-1, 1]) plate(g, [[t * a, y], [0, Y], [0, Y + h], [t * a, y + h]], 0, d, s); }; // two sloping copings that meet over the middle, d out from the wall
  const small = (g, x, y, w, h) => { const q = w * 0.95; g.open(x, y, 0, w, h, lancet, { rise: q, m: 0.1, proud: 0.05 }); stones(g.near, x, y + h - q, w + 0.24, q * 1.12, 0.24, { n: 3 }); slab(g.near, x - w / 2 - 0.35, x + w / 2 + 0.35, y - 0.3, y - 0.1, 0, 0.2, stone, TR); };
  // A doorway under a little gable: red doors, a rose in the arch over them, stones round it, brown copings and a few steps.
  const portal = (g, a, Y, m = 2) => {
    const n = g.near, y = 0.42, S = m * 0.17; plate(g, pointed(0, y, 3.2, 1.98, 1.7), 0, 0.07, white); doors(n, 0, y, 0.07, 1.56, 2.5); rose(n, 0, 3.78, 0.07, 0.36); stones(n, 0, 3.2, 2.0, 1.72, 0.42, { proud: 0.16, n: 6, low: 2 });
    coping(g, a, 5.3, Y - 0.35, 0.34, 0.42, stone); plate(n, [[-0.42, Y - 1.35], [0.42, Y - 1.35], [0, Y - 0.62]], 0, 0.08, stone); n.box(0, 0.22, 0.26, 0.3, 5.0, 5.5, iron, TR); n.at(0, 0.42, 0, y - S).steps(0, 0, 2.3, m, step, { rise: 0.17, run: 0.34 }); n.box(0, 0.21, 2.3, 0.42, -1, y, step, { plain: true });
  };
  const crosses = (g, x0, x1, y) => { const m = Math.round((x1 - x0) / 0.62); for (let i = 0; i <= m; i++) { const x = x0 + (x1 - x0) * i / m; for (const [a, b, c, d] of [[-0.07, 0.07, -0.21, 0.21], [-0.21, -0.07, -0.07, 0.07], [0.07, 0.21, -0.07, 0.07]]) poly(g, [[x + a, y + c], [x + b, y + c], [x + b, y + d], [x + a, y + d]], 0.05, tan); } };
  const teeth = (g, x0, x1, y, m, s, h = 0.22, d = 0.2) => { for (let i = 0; i < m; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / m; g.box(x, d / 2, 0.16, d, y, y + h, s, front); g.face([[x - 0.08, y, 0], [x + 0.08, y, 0], [x + 0.08, y, d], [x - 0.08, y, d]], s, { ...TR, out: [0, -1, 0] }); } };
  // A gable wall 2a wide, its eaves at y and its ridge at Y, with a pointed hole in it: r half its width, sill, springing and rise.
  const gableWall = (g, a, y, Y, foot, [r, sill, spring, rise], depth, s, trim) => {
    const top = x => Y - (Y - y) * Math.abs(x) / a, q = (u, v, l, m) => poly(g, [[u, l], [v, m], [v, top(v)], [u, top(u)]], 0, s), H = u => spring + headAt(u, r, rise), N = 10;
    q(-a, -r, foot, foot); q(r, a, foot, foot); poly(g, [[-r, foot], [r, foot], [r, sill], [-r, sill]], 0, s);
    for (let i = 0; i < N; i++) { const [u, v] = [i, i + 1].map(j => r * Math.sin((j / N - 0.5) * Math.PI)); q(u, v, H(u), H(v)); g.face([[u, H(u), 0], [v, H(v), 0], [v, H(v), -depth], [u, H(u), -depth]], trim, { ...TR, out: [-(u + v), -1, 0] }); }
    for (const t of [-1, 1]) g.face([[t * r, sill, 0], [t * r, spring, 0], [t * r, spring, -depth], [t * r, sill, -depth]], trim, { ...TR, out: [-t, 0, 0] }); g.face([[-r, sill, 0], [r, sill, 0], [r, sill, -depth], [-r, sill, -depth]], trim, { ...TR, out: [0, 1, 0] });
  };
  // the stone foot of a wall that faces +z, from corner x0 to corner x1, left out at doors: gaps [[from, to]...]
  const foot = (g, x0, x1, gaps = []) => { let a = x0 - 0.12; for (const [p, q] of [...gaps, [x1 + 0.12]]) { const o = { sides: i => i === 2 || i === 3 && a < x0 || i === 1 && p > x1 ? false : null }; slab(g, a, p, -1.5, 0.95, 0, 0.12, block, o); slab(g, a, p, 0.95, 1.1, 0, 0.15, stone, { ...TR, ...o }); a = q; } };

  // ---- the hall: brick, with a roof of pale metal
  const A = 9.75, EAVE = 11.5, TOP = 23.1, hall = rect(-0.45, -2.8, 2 * A, 29.6), rake = x => TOP - (TOP - EAVE) * Math.abs(x) / A;
  f.prism(hall, -1.5, EAVE, brick, { plain: true, top: false, sides: i => i === 2 ? false : null }); f.at(-0.45, -2.8, 90).gable(0, 0, 29.6, 2 * A, EAVE, TOP - EAVE, silver, { ov: 0.45, ends: false }); poly(f, [[-0.45 - A, EAVE], [A - 0.45, EAVE], [-0.45, TOP]], 12, brick);
  for (const t of [-1, 1]) { const g = f.at(t * A - 0.45, -2.8, t * 90); foot(g, -14.8, 14.8); ledge(g, -14.8, 14.8, 10.7, 11.2, 0, 0.34, stone, TR); } foot(R, -6, 5.6, [[-3.1, 3.1], [3.79, 4.91]]);
  gableWall(R, A, EAVE, TOP, -1.5, [1.6, 9.2, 12.65, 2.7], 0.42, brick, white); R.open(0, 9.34, -0.42, 2.92, 5.84, great, { rise: 2.55, m: 0.15, proud: 0.05 }); stones(R, 0, 12.65, 3.2, 2.7, 0.56, { proud: 0.14, n: 8, low: 2 }); slab(R, -2.1, 2.1, 8.86, 9.2, 0, 0.26, stone, TR);
  coping(R, A + 0.45, rake(A + 0.45) - 0.42, TOP - 0.42, 0.68, 0.5, white); // the raking boards, a row of teeth under them, and brick steps
  for (const t of [-1, 1]) for (let i = 1; i < 13; i++) { const x = t * i * 0.72; if (x < 5.6 && x > -7) R.near.box(x, 0.2, 0.17, 0.36, rake(x) - 0.78, rake(x) - 0.42, white, front); }
  for (const t of [-1, 1]) for (let i = 0; i < 9; i++) { const x = t * (0.55 + i * 0.78), y = rake(x) - 1.75; if (x > 5.5 || x < -6) continue; slab(R.near, x - 0.08, x + 0.08, y, y + 0.95, 0, 0.09, dkBrick, TR); for (const u of [0, 0.62]) slab(R.near, x - 0.2, x + 0.2, y + u - 0.1, y + u + 0.14, 0, 0.15, dkBrick, TR); }
  crosses(R.near, -5.7, -2.65, 12.3); crosses(R.near, 2.65, 5.4, 12.3);
  // the stage behind it, and lean-tos
  f.box(-0.45, 14.8, 9.1, 5.6, -1.5, 11.7, brick, { plain: true, top: false, sides: i => i === 2 ? false : null }); f.at(-0.45, 14.8, 90).gable(0, 0, 5.6, 9.1, 11.7, 5.7, silver, { ov: 0.2, ends: false }); poly(f, [[-5, 11.7], [4.1, 11.7], [-0.45, 17.4]], 17.6, brick);
  f.box(8, 14.7, 7.8, 5.4, -1.5, 10.6, brick, { plain: true, roof: stone }); f.box(-7.5, 14.85, 5, 5.7, -1.5, 7.6, brick, { plain: true, roof: stone });
  { const a = 9.3, b = 11.9, z0 = 0.7, z1 = 12; f.wall([b, z1], [b, z0], -1.5, 5.4, brick, { plain: true }); f.wall([b, z0], [a, z0], -1.5, [5.4, 8.8], brick, { plain: true }); f.face([[b + 0.2, 5.15, z1], [b + 0.2, 5.15, z0 - 0.15], [a, 8.9, z0 - 0.15], [a, 8.9, z1]], slate, { flags: F.ROOF, out: [1, 1, 0] }); }

  // ---- the belfry on the corner
  const T = R.at(8.55, -1.9), sq = rect(0, 0, 5.8, 5.8); T.prism(sq, -1.5, 22.1, brick, { plain: true, top: false }); T.band(sq, 22, 0.3, 0.28, stone); T.spire(offset(sq, 0.24), 22.3, 23.9, silver); foot(T.at(-2.9, 0, 270), 1.8, 2.9); foot(T.at(0, -2.9, 180), -2.9, 2.9); for (const y of [11.35, 16.35]) T.band(sq, y, 0.24, 0.16, stone, { slope: 0.16 });
  for (const turn of [0, 90, 180, 270]) { const g = T.at(0, 0, turn).at(0, 2.9), n = g.near; // 0: Chapel Street, 90: York Street
    g.open(0, 16.85, 0, 1.74, 4.1, louvre, { rise: 1.7, m: 0.13, proud: 0.07 }); slab(g, -0.07, 0.07, 16.85, 20.1, 0, 0.14, white, TR); for (const t of [-1, 1]) plate(n, [[0, 19.35], [t * 0.13, 19.35], [t * 0.5, 20.12], [t * 0.37, 20.25]], 0, 0.13, white); stones(n, 0, 19.25, 2.0, 1.86, 0.44, { n: 6, low: 2, proud: 0.16 }); teeth(n, -2.6, 2.6, 21.62, 5, dkBrick, 0.38, 0.16);
    if (turn > 90) continue; foot(g, -2.9, 2.9, [[-0.99, 0.99]]);
    plate(g, [[-0.74, 13.1], [0.74, 13.1], [0.56, 13.95], [0, 14.75], [-0.56, 13.95]], 0, 0.1, tan); plate(n, [[-0.42, 13.32], [0.42, 13.32], [0.32, 13.82], [0, 14.3], [-0.32, 13.82]], 0.1, 0.05, white); poly(n, [[-0.3, 13.4], [0.3, 13.4], [0.23, 13.78], [0, 14.12], [-0.23, 13.78]], 0.17, dark);
    for (const x of [-1, 1]) small(g, x, 8.05, 0.52, 2.35); portal(g, 1.98, 7.95, turn ? 3 : 2);
    for (const x of [-2.42, 2.42]) g.buttress(x, 0, -1.5, 16.6, 0.92, 1, brick, { steps: [[5.5, 0.95], [11.6, 0.6], [16.6, 0.34]] });
  }
  // ---- the slate steeple on the other side
  const U = R.at(-8.45, -1.55), us = rect(0, 0, 4.8, 5), eave = offset(us, 0.42); U.prism(us, -1.5, 12.9, brick, { plain: true, top: false }); U.band(us, 12.75, 0.24, 0.3, white); U.cap(eave, 12.98, slate, { up: false }); U.loft(eave, 13, rect(0, 0, 1.15, 0.4), 22, slate); U.box(0, 0, 1.3, 0.5, 21.96, 22.2, iron, TR); foot(U.at(2.4, 0, 90), -2.5, -1.5);
  for (const [turn, a, d] of [[0, 2.4, 2.5], [270, 2.5, 2.4]]) { const g = U.at(0, 0, turn).at(0, d), n = g.near; crosses(n, -a + 0.3, a - 0.3, 12.2); teeth(n, -a, a, 12.53, 9, white, 0.22, 0.22); small(g, 0, 7.85, 0.6, 2.6); foot(g, -a, a, turn ? [] : [[-0.99, 0.99]]); if (!turn) portal(g, 1.7, 7.4);
    for (const x of [-a + 0.45, a - 0.45]) g.buttress(x, 0, -1.5, 9.9, 0.86, 1, brick, { steps: [[5.4, 0.85], [9.9, 0.42]] }); }
  { const g = U.at(0, 2.05), y = 15.7, Y = 18.1, w = 0.62; plate(g, [[-w, y], [w, y], [0, Y]], 0, 0.1, white); poly(g.near, [[-w * 0.62, y + 0.24], [w * 0.62, y + 0.24], [0, Y - 0.55]], 0.13, dark); for (const t of [-1, 1]) g.face([[t * (w + 0.12), y - 0.1, 0.16], [0, Y + 0.16, 0.16], [0, Y + 0.16, -0.8], [t * (w + 0.12), y - 0.1, -0.05]], slate, { flags: F.ROOF, out: [t, 0.5, 0] }); }

  // ---- the porch: a steep slate roof, one great arch, and under it two pairs of red doors between white columns
  const FL = 1.3, D = 3.9, P = R.at(0, D), PA = 3.1; R.prism(rect(0, D / 2, 2 * PA, D), -1.5, 5.5, block, { plain: true, top: false, sides: i => i === 0 || i === 2 ? false : null }); R.at(0, D / 2, 90).gable(0, 0, D, 2 * PA, 5.5, 3.8, slate, { ov: 0.32, ends: false });
  gableWall(P, PA, 5.5, 9.3, -1.5, [2.45, FL, 3.75, 2.75], 0.4, block, white); coping(P, PA + 0.3, 5.0, 8.98, 0.42, 0.34, stone); plate(P.near, [[-0.3, 9.1], [0.3, 9.1], [0.2, 9.75], [-0.2, 9.75]], -0.1, 0.36, stone); stones(P, 0, 3.75, 4.9, 2.75, 0.5, { n: 8, low: 0, proud: 0.16 });
  slab(P.near, -0.06, 0.06, 7.25, 8.1, 0, 0.1, white, TR); slab(P.near, -0.28, 0.28, 7.66, 7.8, 0, 0.12, white, TR);
  const B = P.at(0, -0.4), N = B.near; poly(B, [[-2.5, FL], [2.5, FL], [2.5, 6.6], [-2.5, 6.6]], 0, white); for (const x of [-1.15, 1.15]) { doors(N, x, FL, 0, 1.78, 2.3); plate(N, pointed(x, 4.05, 4.45, 1.9, 1.5, 4), 0, 0.1, tan); plate(N, pointed(x, 4.12, 4.47, 1.55, 1.2, 4), 0.1, 0.04, white); rose(N, x, 4.88, 0.14, 0.34); }
  slab(N, -2.4, 2.4, 3.72, 3.98, 0, 0.3, white, TR); for (const x of [-2.18, 0, 2.18]) { N.lathe(x, 0.2, [[0.19, FL], [0.13, FL + 0.22], [0.125, 3.3], [0.21, 3.5]], white, { n: 8, ...TR }); N.box(x, 0.2, 0.44, 0.36, 3.5, 3.74, white, TR); }
  { // the red sign that bows out over the doors
    const m = 6, r = 5.4, spot = (a, q = r) => [q * Math.sin(a), 0.95 - r + q * Math.cos(a)], at = i => (i / m * 2 - 1) * 31 * Math.PI / 180, y = 3.76, Y = 4.34;
    for (let i = 0; i < m; i++) { const [a, b, c, d] = [spot(at(i)), spot(at(i + 1)), spot(at(i + 1), r - 0.14), spot(at(i), r - 0.14)]; for (const [u, v, o] of [[a, b, 1], [d, c, -1]]) P.face([[u[0], y, u[1]], [v[0], y, v[1]], [v[0], Y, v[1]], [u[0], Y, u[1]]], red, { out: [o * (a[0] + b[0]), 0, o * 9] }); for (const v of [y, Y]) P.face([a, b, c, d].map(p => [p[0], v, p[1]]), red, { out: [0, v - 4, 0] }); }
    const s = 'YALE REPERTORY THEATRE', u = 0.245; [...s].forEach((c, i) => { const a = (i + 0.5 - s.length / 2) * u / r, [x, z] = spot(a); if (c !== ' ') text(P.near.at(x, z, a * 180 / Math.PI), c, 0, 3.92, 0.03, 0.27, white, { center: true, bold: 0.15 }); });
  }
  // eight steps between sloping walls, with rails
  P.box(0, 0.45, 6.4, 0.9, -1.5, FL, step, { plain: true, sides: i => i === 2 ? false : null }); P.at(0, 0.9, 0, 0.1).steps(0, 0, 5.5, 7, step, { rise: 0.171, run: 0.32 });
  for (const t of [-1, 1]) { const x = t * 2.95, o = 0.2, z0 = 0.85, z1 = 3.1, y0 = FL + 0.14; P.face([[x - o, y0, z0], [x + o, y0, z0], [x + o, 0.3, z1], [x - o, 0.3, z1]], step, { out: [0, 1, 0.4] }); for (const s of [-1, 1]) P.face([[x + s * o, -1.5, z0], [x + s * o, y0, z0], [x + s * o, 0.3, z1], [x + s * o, -1.5, z1]], step, { out: [s, 0, 0] }); poly(P, [[x - o, -1.5], [x + o, -1.5], [x + o, 0.3], [x - o, 0.3]], z1, step); rail(P.near, [x, y0, 0.9], [x, 0.34, z1 - 0.06], iron, { h: 0.7, n: 2 }); }
  for (const x of [-0.95, 0.95]) rail(P.near, [x, FL - 0.1, 0.95], [x, 0.1, 3.2], iron, { n: 2 });
  small(R.at(PA, D / 2, 90), 0, 2.6, 0.5, 1.7);
  f.pave([[-13.3, -25.4], [13.4, -25.4], [13.4, -14], [-9, -14], [-9, 17.4], [-13.3, 17.4]], '#b98d76'); // the brick forecourt
  // between the porch and the belfry: a narrow red door with a window over it
  { const g = R.at(4.35, 0), n = g.near; plate(n, pointed(0, 0.1, 2.5, 1.12, 0.62, 3), 0, 0.07, white); slab(n, -0.43, 0.43, 0.1, 2.35, 0.07, 0.05, red, TR); stones(n, 0, 2.5, 1.14, 0.64, 0.26, { n: 3, low: 1 }); small(g, 0, 4.75, 0.66, 2.1); }
}
