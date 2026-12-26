// The Whitman Gate (about 1895), the way from High Street into the Old Campus between Linsly-Chittenden and Street Hall: two brownstone
// piers with great stone balls, between them an arched iron beam under a crest of scrolls, two leaves of bars (one stands open, as in
// the photographs), and iron railings on a low wall out to both halls. After photographs of 2015 to 2021 and Hughson Hawley's
// watercolour of 1895. x runs south along the street, +z looks out over High Street, y = 0 is the land in the gateway.
import { chamfer, offset, rect } from '../landmark-kit.js';
import { block, iron as metal, onLand } from './college-parts.js';
import { flat } from './old-campus-parts.js';

const R = 1.95, SHOULDER = 1.45; // half the opening; from here to the piers the beam runs level
const arch = (x, y, rise) => y + (Math.abs(x) < SHOULDER ? rise * Math.cos(x / SHOULDER * Math.PI / 2) ** 0.8 : 0);
const spiral = (x, y, r, from, turns, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = (from + turns * 360 * i / n) * Math.PI / 180, q = r * (1 - 0.78 * i / n); return [x + q * Math.cos(a), y + q * Math.sin(a)]; }); // winds inwards
const ring = (x, y, r, n = 8) => Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos(i / n * 2 * Math.PI), y + r * Math.sin(i / n * 2 * Math.PI)]);
export const name = 'Whitman Gate';

export function build(k) {
  k.home(-206, 236); const f = onLand(k.at(-206, 236, -118.7), -0.8, -0.8), n = f.near, I = metal(k), { PLAIN, TRIM } = k.F;
  const S = o => k.style('brownstone', { base: null, cornice: null, crenel: 0, ...o, win: { type: 'none', w: 1, h: 2, sp: 4, sill: 1 } });
  const stone = S(flat('#8d7163', 'ashlar')), cope = S(flat('#7f695d')), carved = S(flat('#9a7e6f')), bronze = S(flat('#46554c')), stud = S(flat('#5b5f64')), ivy = S(flat('#4b6e47')), kerb = S(flat('#a98b7d'));
  const land = (x, z) => { const p = f.pt([x, 0, z]); return k.ground(p[0], p[2]) - f.y; };

  // flat iron bent along [x, y] points, w wide and d deep (0: only its two faces), standing at z
  const wire = (g, P, w = 0.045, d = 0.05, z = 0) => { const N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2]; });
    for (let i = 0; i + 1 < P.length; i++) { const [a, b, u, v] = [P[i], P[i + 1], N[i], N[i + 1]], at = (p, m, e, q) => [p[0] + m[0] * e, p[1] + m[1] * e, z + q * d / 2];
      for (const q of [1, -1]) { g.face([at(a, u, -1, q), at(b, v, -1, q), at(b, v, 1, q), at(a, u, 1, q)], I, { out: [0, 0, q] }); if (d) g.face([at(a, u, q, 1), at(b, v, q, 1), at(b, v, q, -1), at(a, u, q, -1)], I, { out: [u[0] * q, u[1] * q, 0] }); } } };
  const upright = (g, x, y0, y1, w = 0.032) => block(g, x, 0, w, w, y0, y1, I), rail = (g, a, b, y, h = 0.05, d = 0.055) => block(g, (a + b) / 2, 0, b - a, d, y, y + h, I, 'fbtu');

  // ---- the piers
  for (const t of [-1, 1]) { const x = t * (R + 0.61), g = f.at(x, 0), q = g.near, C = (w, c = 0.17) => chamfer(0, 0, w, w, c);
    g.prism(C(1.36, 0.19), -0.8, 0.78, stone, { plain: true, top: false }); g.loft(C(1.36, 0.19), 0.78, C(1.2), 0.88, cope); g.prism(C(1.2), 0.88, 4.75, stone, { plain: true, top: false });
    q.band(C(1.2), 4.55, 0.1, 0.05, carved); g.loft(C(1.2), 4.75, C(1.5, 0.21), 4.98, carved, { flags: PLAIN }); g.prism(C(1.62, 0.23), 4.98, 5.12, cope, { plain: true, top: false }); g.loft(C(1.62, 0.23), 5.12, C(0.7, 0.2), 5.26, cope, { top: true }); g.cap(C(1.62, 0.23), 4.98, cope, { up: false });
    g.lathe(0, 0, [[0.27, 5.24], [0.33, 5.3], [0.25, 5.38]], carved, { n: 12 }); g.ball(0, 0, 5.66, 0.35, cope, { n: 14, m: 8 });
    // the bronze tablet in its carved frame
    const Z = 0.6, plate = (P, z, m) => q.face(P.map(([a, b]) => [a, b, z]), m, { flags: PLAIN, out: [0, 0, 1] }); plate([[-0.38, 2.5], [-0.2, 2.32], [0.2, 2.32], [0.38, 2.5], [0.4, 3.35], [0.24, 3.52], [-0.24, 3.52], [-0.4, 3.35]], Z + 0.04, carved); plate([[0, 2.52], [0.24, 2.64], [0.24, 3.27], [-0.24, 3.27], [-0.24, 2.64]], Z + 0.07, bronze);
    for (const [a, b] of [[-0.31, 2.62], [0.31, 2.62], [-0.33, 3.25], [0.33, 3.25], [0, 3.42], [0, 2.42]]) block(q, a, Z + 0.06, 0.11, 0.05, b - 0.055, b + 0.055, cope, 'fblrt'); }

  // ---- the beam from pier to pier, arched in the middle
  { const X = [-R - 0.05, ...Array.from({ length: 13 }, (_, i) => (i / 6 - 1) * SHOULDER), R + 0.05], lo = x => arch(x, 3.97, 0.5), hi = x => arch(x, 4.33, 0.52), D = 0.15;
    for (let i = 0; i + 1 < X.length; i++) { const [a, b] = [X[i], X[i + 1]]; for (const t of [1, -1]) { f.face([[a, lo(a), t * D], [b, lo(b), t * D], [b, hi(b), t * D], [a, hi(a), t * D]], I, { out: [0, 0, t] }); const y = t > 0 ? hi : lo; f.face([[a, y(a), D], [b, y(b), D], [b, y(b), -D], [a, y(a), -D]], I, { out: [0, t, 0] });
      for (const [u, h] of [[lo, 0], [hi, -0.06]]) n.face([[a, u(a) + h, t * (D + 0.03)], [b, u(b) + h, t * (D + 0.03)], [b, u(b) + h + 0.06, t * (D + 0.03)], [a, u(a) + h + 0.06, t * (D + 0.03)]], stud, { flags: TRIM, out: [0, 0, t] }); } }
    for (let i = -8; i <= 8; i++) { const x = i * 0.225, y = (lo(x) + hi(x)) / 2; for (const t of [1, -1]) n.face([[x, y - 0.08, t * (D + 0.01)], [x + 0.055, y, t * (D + 0.01)], [x, y + 0.08, t * (D + 0.01)], [x - 0.055, y, t * (D + 0.01)]], stud, { flags: TRIM, out: [0, 0, t] }); }
    const L = [-0.8, -0.4, 0, 0.4, 0.8]; for (const t of [1, -1]) f.face([...L.map(x => [x, 4.2 + 0.18 * (x / 0.8) ** 2, t * 0.05]), ...L.toReversed().map(x => [x, lo(x) + 0.02, t * 0.05])], I, { out: [0, 0, t] }); }

  // ---- the crest: a tablet of bars under a little shelf, scrolls falling away to both sides
  { const W = (P, w) => wire(n, P, w); block(n, 0, 0, 0.5, 0.2, 6, 6.07, I, 'fblrtu'); block(n, 0, 0, 0.3, 0.08, 5.5, 5.56, I, 'fbtu'); for (const x of [-0.23, -0.15, 0.15, 0.23]) block(n, x, 0, 0.03, 0.04, 4.83, 5.53, I); W([[-0.2, 6], [-0.1, 5.56]]); W([[0.2, 6], [0.1, 5.56]]); W(ring(0, 5.8, 0.09)); for (const x of [-0.05, 0.05]) W([[x, 5.56], [x * 1.4, 5.74]], 0.03); W([[-0.08, 5.45], [-0.03, 5.25], [-0.09, 5.05], [0, 4.95], [0.09, 5.05], [0.03, 5.25], [0.08, 5.45]]);
    for (const t of [-1, 1]) { const M = P => W(P.map(([x, y]) => [x * t, y]));
      M(spiral(0.35, 5.86, 0.15, 180, -1.5)); M(spiral(0.64, 5.64, 0.2, 100, 1.5, 20)); M(spiral(0.95, 5.52, 0.13, 200, -1.5)); M(spiral(0.45, 5.33, 0.16, 90, -1.5)); M(spiral(0.72, 5.32, 0.1, 270, 1.4, 10)); M(spiral(0.76, 5.06, 0.14, 0, 1.5)); M(spiral(1.03, 5, 0.14, 180, -1.5)); M(spiral(0.42, 5.02, 0.14, 260, 1.4)); M(ring(0.58, 4.88, 0.07)); M(ring(1.2, 4.82, 0.08)); M(ring(0.89, 4.8, 0.06)); M(ring(0.51, 5.75, 0.05));
      M([[0.5, 5.12], [0.6, 5.22], [0.85, 5.28], [1.08, 5.22], [1.2, 5.06], [1.26, 4.9], [1.38, 4.8]]); M([[0.22, 5.95], [0.35, 6.01], [0.48, 5.94], [0.52, 5.82], [0.66, 5.84], [0.82, 5.74], [0.86, 5.62], [0.98, 5.65], [1.08, 5.55], [1.06, 5.3]]);
      block(n, t * 1.42, 0, 0.05, 0.1, 4.33, 5.02, I); block(n, t * 1.42, 0, 0.16, 0.14, 5.02, 5.06, I, 'fblrtu'); M(spiral(1.63, 4.62, 0.2, 100, -1.5, 20)); M(spiral(1.83, 4.47, 0.11, 60, 1.4, 10)); M([[1.44, 4.9], [1.6, 4.86], [1.78, 4.74], [1.9, 4.58]]); } }

  // ---- a leaf in the plane of g, hung at x = 0 and reaching to x = W; its head follows the beam
  const leaf = g => { const W = R - 0.03, top = x => arch(R - x, 3.93, 0.5) - (R - x < 0.8 ? 0.28 - 0.18 * ((R - x) / 0.8) ** 2 : 0);
    for (const x of [0.04, 0.46, 0.6, W - 0.03]) upright(g, x, 0.05, top(x), 0.05); for (const x of [0.18, 0.32, ...Array.from({ length: 8 }, (_, i) => 0.6 + (i + 1) * (W - 0.63) / 9)]) upright(g, x, 0.04, top(x));
    for (const y of [0.14, 0.62, 0.95, 2.44, 2.72]) rail(g, 0.02, W, y); const H = Array.from({ length: 8 }, (_, i) => { const x = 0.02 + (W - 0.02) * i / 7; return [x, top(x)]; }); wire(g, H, 0.06, 0.06);
    for (const [y, h] of [[0.67, 0.28], [2.49, 0.23]]) for (let i = 0; i < 9; i++) { const x = 0.11 + i * (W - 0.14) / 9, m = y + h / 2; for (const q of [1, -1]) for (const [a, b, c, d] of [[y, m, 0.05, 0.02], [m, y + h, 0.02, 0.05]]) g.face([[x - c, a, q * 0.02], [x + c, a, q * 0.02], [x + d, b, q * 0.02], [x - d, b, q * 0.02]], I, { out: [0, 0, q] }); } // little balusters
    for (let y = 1.12; y < 3.8; y += 0.3) wire(g, ring(0.53, y, 0.055), 0.025, 0);
    for (const [a, t] of [[0.62, 1], [W - 0.05, -1]]) for (const [y, u] of [[1.23, -1], [2.2, 1], [2.99, -1]]) wire(g, spiral(a + t * 0.21, y, 0.21, t > 0 ? 180 : 0, t * u * -1.5, 20), 0.04, 0.045); };
  leaf(n.at(-R, 0)); // shut
  leaf(n.at(R, -0.1, 180).at(0, 0, -82)); // folded back into the Old Campus

  // ---- the railings on their low walls: from a pier to each hall, a heavier double post on the way to Street Hall
  const fence = (a, b) => { const L = b - a, m = Math.round(L / 0.145), y = Math.max(land(a, 0), land(b, 0)), g = n.at(a, 0, 0, y); f.box(a + L / 2, 0, L, 0.42, -0.8, y + 0.76, stone, { plain: true, top: false }); f.box(a + L / 2, 0, L, 0.52, y + 0.76, y + 0.88, cope, { plain: true, roof: cope });
    for (const h of [1, 2.36, 2.64]) rail(g, 0, L, h, 0.045); for (let i = 1; i < m; i++) { const x = i * L / m, h = i % 2 ? 2.92 : 3.12; upright(g, x, 0.88, h, 0.03); g.spire(rect(x, 0, 0.055, 0.055), h, h + 0.12, I, { flags: PLAIN }); if (i % 2) wire(g, ring(x, 2.52, 0.07), 0.025, 0); } };
  const P1 = R + 1.27; fence(-7.35, -P1); fence(P1, 7.6);
  for (const x of [P1 + 2.4, P1 + 2.55]) { upright(n.at(0, 0, 0, land(x, 0)), x, 0.8, 3.3, 0.06); n.spire(rect(x, 0, 0.13, 0.13), land(x, 0) + 3.3, land(x, 0) + 3.55, I, { flags: PLAIN }); }

  // ---- before it: brownstone flags to the pavement, and beside them a bed of ivy in a stone kerb
  f.pave([[-3.1, 0.2], [2.3, 0.2], [2.3, 6.2], [-3.1, 6.2]], '#b08c7d');
  { const [a, b, c, d] = [2.45, 7.35, 0.3, 6.2], N = 5, g = (x, z) => land(x, z); f.pave([[a, c], [b, c], [b, d], [a, d]], null);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const [x, X] = [i, i + 1].map(q => a + (b - a) * q / N), [z, Z] = [j, j + 1].map(q => c + (d - c) * q / N); f.face([[x, g(x, z) + 0.13, z], [X, g(X, z) + 0.13, z], [X, g(X, Z) + 0.13, Z], [x, g(x, Z) + 0.13, Z]], ivy, { out: [0, 1, 0] }); }
    for (const [p, q, side] of [[[a, c], [a, d], 0], [[a, d], [b, d], 1]]) { const m = 3; for (let i = 0; i < m; i++) { const at = u => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], [u, v] = [at(i / m), at((i + 1) / m)], x = (u[0] + v[0]) / 2, z = (u[1] + v[1]) / 2; f.box(x, z, side ? v[0] - u[0] + 0.16 : 0.16, side ? 0.16 : v[1] - u[1], g(x, z) - 0.3, g(x, z) + 0.19, kerb, { plain: true, roof: kerb }); } } }
}
