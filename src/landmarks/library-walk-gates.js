// The gates at the ends of Library Walk, off photographs: Branford's at the York Street end (2015, 2021), its Pierpont Gate at the High
// Street end (2024) and Jonathan Edwards's at the York Street end (2016, 2023). The leaves stand open, so that you can walk in.
import { headAt } from '../landmark-kit.js';
import { archRing, block, gatehouse, iron, lantern, onLand, oriel } from './college-parts.js';
import { ring, stroke } from './carving.js';

// a leaf hung on side t of a passage w wide and folded back into it; bar(u0, u1, y0, y1, d, s): u runs from the hinge, 0 to 1
function leaf(n, t, w, z) {
  const L = w / 2 - 0.08, g = n.at(t * (w / 2 - 0.06), z, -t * 78);
  return { g, X: u => -t * u * L, bar: (u0, u1, y0, y1, d, s) => block(g, -t * (u0 + u1) / 2 * L, 0, (u1 - u0) * L, d, y0, y1, s, 'fblrtu') };
}
const rail = (n, w, y, z, s) => block(n, 0, z, w, 0.06, y, y + 0.08, s, 'fbu');

// Branford's gate at the York Street end: a steep gable with a canted window on a corbel, a slit above it, a moulded arch with two square
// bosses beside it, and black iron leaves, studded, under a fixed head with two lilies
export function davenportGate(B, x, z, stone, lime, tudor, leaded) {
  const w = 2.2, sp = 1.65, rise = 1.45, h = 2.3, I = iron(B.k), c = 0.35;
  const q = gatehouse(B, x, z, 0, w, sp, rise, stone, lime, { c, a: 2.55, y: 11.4, el: 7.7, back: 3.6, bw: [0, 0] }), { Z, up } = q, n = q.near;
  q.arches([-1.65, Z + 0.03], [1.65, Z + 0.03], -1, 4.25, lime, { w: w + 0.72, spring: sp + 1, rise: rise + 0.4, depth: 0.05, back: false }); // the dressed stone about the arch
  for (const t of [-1, 1]) { block(n, t * 1.72, Z + 0.08, 0.14, 0.16, 3.05, 4.3, lime, 'flr'); block(n, t * 1.77, Z + 0.1, 0.34, 0.2, 2.72, 3.06, lime, 'flrtu'); stroke(n, ring(t * 1.77, 2.89, 0.08, 6), Z + 0.215, 0.05, lime); }
  oriel(q, 0, Z, 2.3, 0.62, 4.75, 9, [[5.6, 1.95]], lime, tudor, { c: 0.5, foot: 1.05 }); lantern(q, 0, 3.05, Z + 0.2, { r: 0.12, h: 0.36, hang: 0.25 });
  n.open(c, 9.5 + up, Z, 0.42, 1.05, leaded, { m: 0.12 });
  for (const t of [-1, 1]) { const { g, X, bar } = leaf(n, t, w, 0.05);
    bar(0, 0.14, 0.05, h, 0.07, I); bar(0.86, 1, 0.05, h, 0.07, I); for (const [a, b] of [[0.05, 0.27], [0.92, 1.08], [h - 0.17, h]]) { bar(0.14, 0.86, a, b, 0.07, I); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) stroke(g, [[X(0.2 + i * 0.2) - 0.02, (a + b) / 2], [X(0.2 + i * 0.2) + 0.02, (a + b) / 2]], s * 0.05, 0.04, I, true); }
    for (let i = 1; i < 5; i++) { const u = 0.14 + i * 0.144; bar(u - 0.013, u + 0.013, 0.27, h - 0.17, 0.026, I); } }
  rail(n, w, h + 0.02, 0.05, I); for (let i = -3; i <= 3; i++) { const v = i * w / 7.6; stroke(n, [[v, h + 0.1], [v, sp + headAt(v, w / 2, rise)]], 0.05, 0.026, I, true); }
  for (const t of [-1, 1]) { const v = t * 0.42, y = h + 0.14, o = 0.08; stroke(n, [[v, y], [v, y + 0.36]], o, 0.07, I, true); for (const e of [-1, 1]) stroke(n, [[v, y + 0.12], [v + e * 0.09, y + 0.22], [v + e * 0.12, y + 0.15]], o, 0.035, I, true); }
}

// the Pierpont Gate's doors of orange-brown wood, bound with iron straps, open squares with bars between them, and the lattice over them
export function pierpontDoors(q, w, sp, rise) {
  const n = q.near, k = q.k, I = iron(k), wood = k.style('limestone', { wall: '#a4512c', mat: 'plain', trim: '#a4512c', roof: '#a4512c', roofMat: 'flat', base: null, cornice: null, win: { type: 'none' } }), h = 2.12, z = 0.1;
  for (const t of [-1, 1]) { const { g, X, bar } = leaf(n, t, w, z), o = 0.225, p = 0.81;
    bar(0, o, 0.02, h, 0.06, wood); bar(p, 1, 0.02, h, 0.06, wood);
    for (const [a, b] of [[0.01, 0.12], [0.236, 0.296], [0.42, 0.5], [0.624, 0.678], [0.92, 1]]) bar(o, p, a * h, b * h, 0.06, wood);
    for (const [a, b] of [[0.015, 0.08], [0.24, 0.285], [0.425, 0.49], [0.627, 0.67], [0.94, 0.98]]) bar(0, 0.96, a * h, b * h, 0.085, I);
    for (const u of [0.37, 0.517, 0.665]) bar(u - 0.012, u + 0.012, 0.12 * h, 0.92 * h, 0.026, I); bar(o, p, 0.79 * h, 0.803 * h, 0.03, I);
    for (const s of [-1, 1]) stroke(g, ring(X(0.5), 0.43 * h, 0.085, 10), s * 0.06, 0.03, I, true); }
  rail(n, w, h + 0.01, z, I); // the lattice: slanting bars both ways, each cut off by the arch
  const top = x => sp + headAt(x, w / 2, rise), y0 = h + 0.09;
  for (const t of [-1, 1]) for (let i = -4; i <= 4; i++) { const x0 = i * w / 9; let d = 0; while (d < w && Math.abs(x0 + t * d) < w / 2 && y0 + d * 1.15 < top(x0 + t * d)) d += 0.03; if (d > 0.1) stroke(n, [[x0, y0], [x0 + t * d, y0 + d * 1.15]], z + t * 0.012, 0.028, I, true); }
}

// Jonathan Edwards at the York Street end: a plain moulded arch, black leaves of upright bars, one lamp over the point of the arch
export function edwardsYorkEnd(J, x, z, lime) {
  const q = onLand(J, x, z, 180), n = q.near, w = 2.6, sp = 2.1, rise = 1.3, I = iron(J.k);
  archRing(n, 0, 0, w + 0.02, -0.4, sp, rise, 0.2, 0.1, lime); archRing(n, 0, 0, w + 0.4, -0.4, sp, rise + 0.22, 0.2, 0.2, lime);
  lantern(q, 0, sp + rise + 0.75, 0, { reach: 0.4 });
  for (const t of [-1, 1]) { const { bar } = leaf(n, t, w, -0.1); for (const u of [0, 0.95]) bar(u, u + 0.05, 0.05, 2.1, 0.05, I); for (const y of [0.1, 1, 2]) bar(0, 1, y, y + 0.06, 0.04, I); for (let i = 1; i < 8; i++) bar(i / 8 - 0.01, i / 8 + 0.01, 0.1, 2.05, 0.024, I); }
}
