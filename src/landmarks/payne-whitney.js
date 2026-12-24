// Payne Whitney Gymnasium (John Russell Pope, 1930-32), Tower Parkway: the "cathedral of sweat". A Gothic keep of tan stone, 60 m high,
// with windows 23 m tall between its corner piers, stands behind a great arch; two gabled wings and two long arcaded blocks flank it.
// The blocks and wings are the measured ones with new fronts; the tower is modelled whole, for the scan has only its roofs.
import { offset } from '../landmark-kit.js';
import { gabled, orders, rake } from './gothic-parts.js';

export const name = 'Payne Whitney Gymnasium';
const AT = [-303.13, -363.24, 33.19], C = Math.cos(AT[2] * Math.PI / 180), S = Math.sin(AT[2] * Math.PI / 180), world = ([x, z]) => [AT[0] + x * C + z * S, AT[1] - x * S + z * C];
export const cuts = [[[7, 27], [29, 27], [29, -5.7], [14.5, -5.7], [14.5, -1], [7, -1]].map(world)];
const STONE = { wall: '#b8ae99', trim: '#c9c0aa', roof: '#958f84', base: null, glass: '#454d59', crenel: 0, parapet: 0.8, doorCol: '#54402f' };
const WALLS = ['gothic', { ...STONE, win: { type: 'lancet', w: 1.5, h: 4.9, sp: 5.4, sill: 3.4 }, floorH: 9.4, door: 0 }];
export const styles = { w49602467: WALLS, m6424: WALLS };

export function build(k) {
  k.home(-285, -361); const f = k.at(...AT, 2.5), t = f.at(18, 11.5), A = 10.8, B = 13.5; // t: the middle of the tower, 2A wide and 2B deep
  const st = (o = {}) => k.style('gothic', { ...STONE, base: null, ...o }), win = (type, o) => st({ win: { type, w: 2, h: 5, sp: 9, sill: 1 }, ...o });
  const stone = st(), lime = st({ wall: STONE.trim, mat: 'ashlar' }), tracery = win('tracery'), lancet = win('lancet'), dark = win('arched', { glass: '#33363c' }), niche = win('door', { doorCol: '#9d937f' }), door = win('door'), rose = win('rose'), shade = st({ wall: '#a0967f', trim: '#a0967f' });
  const plain = { plain: true };

  // the shaft: four piers, their corners cut back for a slender shaft, with the windows' wall set back between them
  const N = 0.75, E = A - N, G = B - N, back = [[A, -G], [E, -G], [E, -B], [-E, -B], [-E, -G], [-A, -G]];
  t.prism([[-E, B], [-4.95, B], [-4.95, B - 1.4], [4.95, B - 1.4], [4.95, B], [E, B], [E, G], [A, G], [A, 8.5], [A - 1.4, 8.5], [A - 1.4, -6.9], [A, -6.9], ...back, [-A, -6.9], [1.4 - A, -6.9], [1.4 - A, 8.5], [-A, 8.5], [-A, G], [-E, G]], -1.5, 56, stone, plain);
  for (const q of [-1, 1]) for (const r of [-1, 1]) t.lathe(q * (A - N / 2), r * (B - N / 2), [[0.2, -1.5], [0.2, 54.1], [0.34, 54.5], [0.34, 54.8], [0, 55.1]], lime, { n: 6 });
  t.box(-0.1, -15.6, 10.8, 5.8, -1.5, 47.6, stone, plain); t.prism([[-A, -6.3], [A, -6.3], ...back], 56, 59.4, stone, plain); // lifts and stairs behind it
  // front: two windows, sides: three; b: the bay, c: the middle of the row (the sides' rows are nearer the back)
  for (const [a, D, c, n, b, foot] of [[0, B, 0, 2, 5.56, 17.2], [90, A, -0.8, 3, 5.2, 21.6], [270, A, 0.8, 3, 5.2, 21.6]]) {
    const s = t.at(0, 0, a).at(c, 0), m = s.near, L = n * b / 2, P = D - 0.6, xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * b);
    s.box(0, P - 0.4, 2 * L, 0.8, -1.5, foot, stone, plain);
    s.arches([-L, P], [L, P], foot, 54, stone, { n, w: 4.36, spring: 47.6 - foot, rise: 2.5, depth: 0.8, back: false });
    for (const x of xs) {
      orders(m, x, P - 0.02, 4.36, foot, 47.6 - foot, 2.5, lime, { n: 2, step: 0.25, deep: 0.26 });
      s.open(x, 26.7, P - 0.8, 2.64, 22.7, tracery, { rise: 1.7, m: 0.3, proud: 0.12 }); m.box(x, P - 0.62, 2.7, 0.2, 33.4, 33.8, lime, plain); // a wheel of tracery in each head, a bar of stone across the middle
      if (!a) for (const i of [-1, 0, 1]) s.open(x + i * 0.86, 18.7, P - 0.8, 0.5, 6.2, lancet, { rise: 0.4, m: 0.12, proud: 0.1 });
      s.box(x, P - 0.5, 3.4, 0.6, 25.15, 26.35, stone, plain); s.open(x, 46.6, P - 0.8, 2.1, 2.1, rose, { m: 0.1, proud: 0.16 });
    }
    for (let i = 1; i < n; i++) { const x = xs[i] - b / 2; s.box(x, P + 0.16, 0.8, 0.4, foot, 60.15, stone, plain); s.box(x, P + 0.3, 0.46, 0.5, 52, 59, stone, plain); } // pilasters, ending in stout crosses
    // the parapet, corbelled out: a slot over every window, the merlons rising to the pilasters
    m.box(0, P + 0.12, 2 * L, 0.5, 53.9, 54.25, shade, plain); for (let i = 0; i < n * 8; i++) m.box((i + 0.5 - n * 4) * b / 8, P + 0.1, 0.24, 0.3, 53.5, 53.9, shade, { plain: true, top: false }); s.box(0, P - 0.2, 2 * L, 0.9, 54, 56.7, stone, plain);
    for (let i = 0; i <= n; i++) { const x0 = i ? xs[i - 1] + 0.35 : -L, x1 = i < n ? xs[i] - 0.35 : L, mid = i && i < n; s.box((x0 + x1) / 2, P - 0.2, x1 - x0, 0.9, 56.7, mid ? 59 : 58.6, stone, { plain: true, roof: lime }); if (mid) s.box((x0 + x1) / 2, P - 0.18, 1.8, 1, 59, 59.5, stone, { plain: true, roof: lime }); }
  }
  // the front piers' hollow tops, and on every free face of a corner a buttress in three gabled stages
  for (const q of [-1, 1]) t.prism([[q * E, B], [q * 4.95, B], [q * 4.95, B - 0.9], [q * (E - 0.9), B - 0.9], [q * (E - 0.9), G - 0.9], [q * (A - 0.9), G - 0.9], [q * (A - 0.9), 8.5], [q * A, 8.5], [q * A, G], [q * E, G]], 56, 60.3, stone, { plain: true, roof: lime });
  for (const [a, H, D] of [[0, A, B], [90, B, A], [180, A, B], [270, B, A]]) for (const q of [-1, 1]) {
    const s = t.at(0, 0, a), tight = a === 90 && q < 0, x = q * (H - (tight ? 1.58 : 2.12)), w = tight ? 1.6 : 2.7; // (the stair tower stands beside one of them)
    gabled(s, x, D, w, -1.5, 26.6, 1.7, stone, shade); gabled(s, x, D, w - 0.4, 26.6, 36.5, 1.15, stone, shade); gabled(s, x, D, w - 0.8, tight ? 36.5 : 45, 46, 0.6, stone, shade);
    if (!tight) { s.box(x, D + 0.3, w - 0.8, 0.6, 36.5, 39.5, stone, { plain: true, roof: lime }); for (const e of [-1, 1]) s.box(x + e * 0.75, D + 0.3, 0.4, 0.6, 39.5, 45, stone, { plain: true, top: false }); } // (the top one a niche)
  }
  // the stair tower on its right side, one corner cut off, under a leaded roof
  { const T = [[10, 12.1], [13, 12.1], [14.85, 10.25], [14.85, 7.3], [10, 7.3]], m = t.near; t.prism(T, -1.5, 45.4, stone, plain); t.loft(offset(T, 0.14), 45.4, [[10, 11], [12.2, 11], [13.2, 10], [13.2, 8.4], [10, 8.4]], 46.9, st({ roof: '#8d8f88', roofMat: 'metal' }), { top: true });
    for (const y of [33.3, 41.6, 45]) m.band(T, y, 0.32, 0.12, lime); for (const y of [30.4, 35.4, 43]) t.at(14.85, 8.8, 90).open(0, y, 0, 0.36, 1.9, dark, { m: 0.1 }); }
  f.box(31, 12.6, 4.4, 15.2, -1.5, 21.6, stone, plain); // between tower and right wing, where the scan fell through

  // the porch: a great arch, and over it an open gallery with a statue under a canopy
  const Z = B + 1.2, p = t.near;
  t.arches([-7.36, Z], [7.36, Z], -1.5, 10.4, stone, { w: 6.6, spring: 6.4, rise: 4.6, depth: 0.4, back: false }); t.cap([[-7.36, Z], [7.36, Z], [7.36, B - 0.7], [-7.36, B - 0.7]], 10.4, lime);
  const o = orders(t, 0, Z - 0.4, 6.6, -1.5, 6.4, 4.6, lime, { n: 2, step: 0.42, deep: 0.45 });
  t.arches([-3, o.z], [3, o.z], -1.5, 10.2, stone, { w: o.r * 2, spring: 6.4, rise: o.q, depth: 0.5, back: false });
  for (const x of [-1.6, 0, 1.6]) t.open(x, -0.1, B - 0.6, 1.25, 3.1, door, { m: 0.12, proud: 0.1 }); t.open(0, 3.7, B - 0.6, 4.6, 5.2, tracery, { rise: 3.2, m: 0.16, proud: 0.1 });
  for (let i = 0; i < 3; i++) t.box(0, Z + 0.55 - i * 0.35, 8.4 - i * 0.5, 1.5, -1.5, -0.04 + i * 0.12 - 0.2, lime, plain);
  for (let i = -9; i <= 9; i++) if (i) p.box(i * 0.78, Z - 0.3, 0.24, 0.34, 10.4, 13.5, lime, { plain: true, top: false }); p.box(0, Z - 0.3, 14.7, 0.5, 13.5, 14, lime, plain); p.box(0, Z - 0.25, 14.7, 0.6, 10.2, 10.75, lime, plain);
  t.box(0, Z - 0.2, 1.9, 0.9, 9.4, 14.6, lime, plain); p.open(0, 10.9, Z + 0.25, 1.1, 3.1, niche, { rise: 0.7, m: 0.12, proud: 0.04 }); p.spire([[-0.95, Z + 0.25], [0.95, Z + 0.25], [0.95, Z - 0.65], [-0.95, Z - 0.65]], 14.6, 16.6, lime, { flags: k.F.TRIM });
  p.lathe(0, Z + 0.42, [[0.3, 10.8], [0.34, 11.4], [0.26, 12], [0.33, 12.5], [0.12, 12.75], [0.17, 13], [0, 13.2]], lime, { n: 8, soft: true });

  // the two gabled wings: a tall moulded arch round a lancet, a doorway under it, buttresses at the corners
  for (const [x, H] of [[-3.05, 7.05], [39.85, 6.95]]) {
    const g = f.at(x, 31.05), m = g.near, z = 0.5;
    g.wall([-2.7, 0.07], [2.7, 0.07], -1.5, 23.7, stone, plain);
    g.arches([-H, z], [H, z], -1.5, 7.6, stone, { w: 3.7, spring: 4.9, rise: 2.5, depth: 0.2, back: false }); orders(g, 0, z - 0.2, 3.7, -1.5, 4.9, 2.5, lime, { n: 1, step: 0.36, deep: 0.24 });
    g.arches([-H, z], [H, z], 7.6, 23.9, stone, { w: 4.5, spring: 12, rise: 3.6, depth: 0.2, back: false }); orders(g, 0, z - 0.2, 4.5, 7.6, 12, 3.6, lime, { n: 1, step: 0.5, deep: 0.24 });
    g.open(0, 12.6, 0.07, 1.8, 9.4, tracery, { rise: 1.6, m: 0.22, proud: 0.1 }); g.open(0, -0.2, 0.07, 2.3, 4.4, door, { rise: 1.7, m: 0.14, proud: 0.1 });
    for (const q of [-1, 1]) { const a = [q * H, z], b = [0, z]; g.wall(...(q < 0 ? [a, b] : [b, a]), 23.9, q < 0 ? [23.9, 26.5] : [26.5, 23.9], stone, plain); g.wall(...(q < 0 ? [[-H, -0.3], [-H, z]] : [[H, z], [H, -0.3]]), -1.5, 23.9, stone, plain); rake(g, q * (H + 0.1), 23.8, 0, 26.45, z + 0.12, -0.35, 0.3, lime);
      gabled(g, q * (H - 1), z, 1.9, -1.5, 9.2, 1.1, stone, shade); gabled(g, q * (H - 1), z, 1.6, 9.2, 17.6, 0.6, stone, shade); }
    m.box(0, z + 0.05, 2 * H - 3.9, 0.3, 7.5, 7.85, lime, plain);
  }
  // the long blocks: every bay a pointed recess with a narrow window over a low dark arch
  for (const [x, z0, n, b, top] of [[-29.65, 30.05, 6, 6.42, 12.35], [70.6, 29.62, 4, 6.35, 11.35], [50.4, 29.42, 1, 7.3, 12.35]]) {
    const g = f.at(x, z0), m = g.near, L = n * b / 2, z = 0.62;
    g.wall([-L, 0.06], [L, 0.06], -1.5, top - 0.6, stone, plain); g.arches([-L, z], [L, z], -1.5, top, stone, { n, w: 3.9, spring: 8.1, rise: 2.7, depth: 0.56, back: false }); g.cap([[-L, z], [L, z], [L, -0.4], [-L, -0.4]], top, lime); m.box(0, z, 2 * L, 0.24, top - 0.95, top - 0.65, lime, plain);
    for (const q of [-1, 1]) g.wall(...(q < 0 ? [[-L, -0.4], [-L, z]] : [[L, z], [L, -0.4]]), -1.5, top, stone, plain);
    for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * b; g.open(u, -0.1, 0.06, 2.7, 3.2, dark, { rise: 0.8, m: 0.2, proud: 0.1 }); g.open(u, 4.7, 0.06, 1, 4.1, lancet, { rise: 0.8, m: 0.2, proud: 0.1 }); }
    for (let i = 0; i <= n; i++) gabled(g, (i - n / 2) * b * 0.997, z, 1.1, -1.5, 7.9, 0.75, stone, shade);
  }
}
