// The Whitman Gate (about 1895), the way from High Street into the Old Campus between Linsly-Chittenden and Street Hall: two brownstone
// piers with great stone balls, between them an arched iron beam under a crest of scrolls, two leaves of bars (one stands open, as in
// the photographs), and iron railings on a low wall out to both halls. After photographs of 2015 to 2021 and Hughson Hawley's
// watercolour of 1895. x runs south along the street, +z looks out over High Street, y = 0 is the land in the gateway.
import { chamfer, offset, rect } from '../landmark-kit.js';
import { block, iron as metal, onLand } from './college-parts.js';
import { flat } from './old-campus-parts.js';

const R = 1.95, SHOULDER = 1.21; // half the opening; from here to the piers the beam runs level
const arch = (x, y, rise) => { const r = (SHOULDER ** 2 + rise ** 2) / (2 * rise); return y + (Math.abs(x) < SHOULDER ? Math.sqrt(r * r - x * x) - r + rise : 0); };
const spiral = (x, y, r, from, turns, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = (from + turns * 360 * i / n) * Math.PI / 180, q = r * (1 - 0.78 * i / n); return [x + q * Math.cos(a), y + q * Math.sin(a)]; }); // winds inwards
export const ring = (x, y, r, n = 8) => Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos(i / n * 2 * Math.PI), y + r * Math.sin(i / n * 2 * Math.PI)]);
const curve = (P, m = 3) => P.flatMap((p, i) => { if (i + 1 === P.length) return [p]; const a = P[Math.max(0, i - 1)], b = P[i + 1], c = P[Math.min(P.length - 1, i + 2)]; return Array.from({ length: m }, (_, j) => { const t = j / m; return [0, 1].map(q => p[q] + (b[q] - a[q]) * t / 2 + (a[q] - 2.5 * p[q] + 2 * b[q] - c[q] / 2) * t * t + (1.5 * (p[q] - b[q]) + (c[q] - a[q]) / 2) * t ** 3); }); }); // a smooth line through the points
// flat metal (or carved stone) bent along [x, y] points, w wide and d deep (0: only its two faces), standing at z
export const wire = (g, s, P, w = 0.045, d = 0.05, z = 0) => { const N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2]; });
  for (let i = 0; i + 1 < P.length; i++) { const [a, b, u, v] = [P[i], P[i + 1], N[i], N[i + 1]], at = (p, m, e, q) => [p[0] + m[0] * e, p[1] + m[1] * e, z + q * d / 2];
    for (const q of [1, -1]) { g.face([at(a, u, -1, q), at(b, v, -1, q), at(b, v, 1, q), at(a, u, 1, q)], s, { out: [0, 0, q] }); if (d) g.face([at(a, u, q, 1), at(b, v, q, 1), at(b, v, q, -1), at(a, u, q, -1)], s, { out: [u[0] * q, u[1] * q, 0] }); } } };
export const name = 'Whitman Gate';

export function build(k) {
  k.home(-206, 236); const f = onLand(k.at(-206, 236, -118.7), -0.8, -0.8), n = f.near, I = metal(k), { PLAIN, TRIM } = k.F;
  const S = o => k.style('brownstone', { base: null, cornice: null, crenel: 0, ...o, win: { type: 'none', w: 1, h: 2, sp: 4, sill: 1 } });
  const stone = S(flat('#776157')), cope = S(flat('#66554d')), carved = S(flat('#5f4e46')), joint = S(flat('#9c897e')), bronze = S(flat('#3f4d45')), stud = S(flat('#5b5f64')), ivy = S(flat('#4b6e47')), kerb = S(flat('#a98b7d'));
  const land = (x, z) => { const p = f.pt([x, 0, z]); return k.ground(p[0], p[2]) - f.y; };
  const upright = (g, x, y0, y1, w = 0.032) => block(g, x, 0, w, w, y0, y1, I), rail = (g, a, b, y, h = 0.05, d = 0.055) => block(g, (a + b) / 2, 0, b - a, d, y, y + h, I, 'fbtu');

  // ---- the piers, of great smooth blocks with pale joints
  for (const t of [-1, 1]) { const x = t * (R + 0.6), g = f.at(x, 0), q = g.near, C = (w, c = 0.17) => chamfer(0, 0, w, w, c);
    g.prism(C(1.36, 0.2), -0.8, 0.5, stone, { plain: true, top: false }); g.loft(C(1.36, 0.2), 0.5, C(1.3, 0.19), 0.56, cope); g.prism(C(1.3, 0.19), 0.56, 0.95, stone, { plain: true, top: false }); g.loft(C(1.3, 0.19), 0.95, C(1.19), 1.04, cope); g.prism(C(1.19), 1.04, 4.75, stone, { plain: true, top: false });
    for (let y = 4.55, i = 0; y > 1.2; y -= i++ % 2 ? 0.3 : 0.48) q.band(C(1.19), y, 0.018, 0.006, joint, { flags: PLAIN });
    g.loft(C(1.19), 4.75, C(1.36, 0.2), 4.95, carved, { flags: PLAIN }); g.prism(C(1.48, 0.21), 4.95, 5.08, cope, { plain: true, top: false }); g.loft(C(1.48, 0.21), 5.08, C(0.8, 0.2), 5.2, cope, { top: true }); g.cap(C(1.48, 0.21), 4.95, cope, { up: false });
    q.band(C(1.19), 4.68, 0.07, 0.035, cope, { flags: PLAIN }); g.lathe(0, 0, [[0.3, 5.18], [0.2, 5.24], [0.24, 5.32]], carved, { n: 12 }); g.ball(0, 0, 5.56, 0.335, cope, { n: 16, m: 10 });
    // the bronze tablet, pointed below, in a frame of carved scrolls with a winged head on top
    const Z = 0.595, plate = (P, z, m) => q.face(P.map(([a, b]) => [a, b, z]), m, { flags: PLAIN, out: [0, 0, 1] }), W = (P, w = 0.04, d = 0.06) => wire(q, carved, P, w, d, Z + d / 2);
    plate([[0, 2.36], [0.23, 2.47], [0.23, 3.15], [-0.23, 3.15], [-0.23, 2.47]], Z + 0.03, cope); plate([[0, 2.42], [0.185, 2.51], [0.185, 3.1], [-0.185, 3.1], [-0.185, 2.51]], Z + 0.05, bronze); W([[0, 2.36], [0.23, 2.47], [0.23, 3.15], [-0.23, 3.15], [-0.23, 2.47], [0, 2.36]], 0.035, 0.08);
    q.ball(0, Z + 0.05, 3.36, 0.07, carved, { n: 8, m: 6 });
    for (const e of [-1, 1]) { const M = P => W(P.map(([a, b]) => [a * e, b])); M(curve([[0.06, 3.33], [0.13, 3.43], [0.22, 3.42], [0.27, 3.34]], 2)); M(curve([[0.07, 3.28], [0.15, 3.35], [0.22, 3.33]], 2)); M(spiral(0.27, 3.25, 0.075, 90, -1.3, 10)); M(spiral(0.14, 3.23, 0.055, 200, 1.3, 9)); for (const [y, u] of [[3.06, 1], [2.88, -1], [2.7, 1], [2.52, -1]]) M(spiral(0.295, y, 0.06, 90 * u, 1.3 * u, 9)); M(spiral(0.27, 2.36, 0.075, 60, -1.3, 10)); M(curve([[0.02, 2.29], [0.1, 2.26], [0.18, 2.31], [0.21, 2.38]], 2)); } }

  // ---- the beam from pier to pier, arched in the middle, set with flowers; a lens of iron hangs in the arch
  { const X = [-R - 0.05, ...Array.from({ length: 17 }, (_, i) => (i / 8 - 1) * SHOULDER), R + 0.05], lo = x => arch(x, 4, 0.5), hi = x => arch(x, 4.33, 0.48), D = 0.15;
    for (let i = 0; i + 1 < X.length; i++) { const [a, b] = [X[i], X[i + 1]]; for (const t of [1, -1]) { f.face([[a, lo(a), t * D], [b, lo(b), t * D], [b, hi(b), t * D], [a, hi(a), t * D]], I, { out: [0, 0, t] }); const y = t > 0 ? hi : lo; f.face([[a, y(a), D], [b, y(b), D], [b, y(b), -D], [a, y(a), -D]], I, { out: [0, t, 0] });
      for (const [u, h, e] of [[lo, 0, 0.03], [hi, -0.07, 0.05]]) { n.face([[a, u(a) + h, t * (D + e)], [b, u(b) + h, t * (D + e)], [b, u(b) + h + 0.06, t * (D + e)], [a, u(a) + h + 0.06, t * (D + e)]], I, { flags: TRIM, out: [0, 0, t] }); n.face([[a, u(a) + h + 0.06, t * (D + e)], [b, u(b) + h + 0.06, t * (D + e)], [b, u(b) + h + 0.06, t * D], [a, u(a) + h + 0.06, t * D]], stud, { flags: TRIM, out: [0, 1, 0] }); } } }
    for (let i = -9; i <= 9; i++) { const x = i * 0.2, y = (lo(x) + hi(x)) / 2 - 0.01; for (const t of [1, -1]) for (const a of [0, 45]) n.face([0, 1, 2, 3].map(j => { const q = (a + j * 90) * Math.PI / 180, r = i ? 0.05 : 0.07; return [x + r * Math.cos(q), y + r * Math.sin(q), t * (D + 0.01 + a / 9000)]; }), stud, { flags: TRIM, out: [0, 0, t] }); }
    const L = [-0.62, -0.4, -0.2, 0, 0.2, 0.4, 0.62]; for (const t of [1, -1]) f.face([...L.map(x => [x, 4.24 + (lo(0.62) - 4.24) * (x / 0.62) ** 2, t * 0.05]), ...L.toReversed().slice(1, -1).map(x => [x, lo(x) + 0.02, t * 0.05])], I, { out: [0, 0, t] }); n.ball(0, 0, 4.38, 0.075, I, { n: 8, m: 6 }); }

  // ---- the crest, drawn from the photograph of 2017: a lyre of bars with a flower under a little shelf, scrolls falling away to both sides
  { const g = n.at(0, 0, 0, -0.04), W = (P, w = 0.03, d = 0.035) => wire(g, I, P, w, d); block(g, 0, 0, 0.46, 0.16, 5.94, 5.98, I, 'fblrtu'); block(g, 0, 0, 0.5, 0.2, 5.98, 6.03, I, 'fblrtu'); for (const y of [5.4, 5.47]) block(g, 0, 0, 0.5, 0.05, y, y + 0.022, I, 'fbtu');
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; W(ring(0.062 * Math.cos(a), 5.79 + 0.062 * Math.sin(a), 0.03, 6), 0.013, 0); } W(ring(0, 5.79, 0.022, 6), 0.013, 0); W(curve([[0, 5.3], [-0.03, 5.24], [0, 5.18], [0.03, 5.24], [0, 5.3]], 2)); // the flower, the bud
    for (const t of [-1, 1]) { const M = (P, w, d) => W(P.map(([x, y]) => [x * t, y]), w, d), L = (P, w, d) => M(curve(P), w, d), Q = (x, y, r, a, u, i = 12) => M(spiral(x, y, r, a, u, i), 0.024, 0);
      for (const x of [0.09, 0.17, 0.24]) M([[x, 4.95], [x, 5.41]], 0.014); for (const x of [0.03, 0.07]) M([[x, 5.5], [x, 5.68]], 0.012); L([[0.02, 5.27], [0.04, 5.35], [0.09, 5.38]]); L([[0, 5.18], [0.06, 5.1], [0.06, 5.03], [0, 4.95]]); L([[0, 4.92], [0.08, 4.96], [0.18, 4.95], [0.29, 4.9]]); M(ring(0.2, 5.33, 0.025, 6), 0.014, 0); Q(0.12, 5.52, 0.04, 90, -1.1, 8);
      L([[0.26, 5.82], [0.22, 5.86], [0.27, 5.89], [0.33, 5.84], [0.3, 5.77], [0.24, 5.78], [0.18, 5.84], [0.2, 5.9], [0.27, 5.935], [0.35, 5.89], [0.36, 5.8]], 0.022, 0); L([[0.22, 5.93], [0.15, 5.82], [0.14, 5.7], [0.17, 5.57], [0.24, 5.48], [0.36, 5.425], [0.5, 5.425], [0.6, 5.5], [0.635, 5.6], [0.6, 5.7], [0.49, 5.75], [0.39, 5.71], [0.35, 5.63], [0.38, 5.56], [0.45, 5.54], [0.51, 5.58], [0.5, 5.65], [0.45, 5.66], [0.43, 5.61]], 0.036); L([[0.35, 5.63], [0.34, 5.54], [0.29, 5.5], [0.23, 5.54], [0.26, 5.59], [0.29, 5.56]], 0.022, 0); Q(0.55, 5.53, 0.04, 90, -1.1, 8);
      M(ring(0.365, 5.76, 0.035), 0.018, 0); L([[0.55, 5.43], [0.64, 5.38], [0.74, 5.33], [0.84, 5.32]], 0.045); M([[0.845, 5.37], [0.845, 5.19]], 0.026); L([[0.66, 5.38], [0.655, 5.46], [0.7, 5.52], [0.77, 5.525], [0.82, 5.46], [0.78, 5.39], [0.71, 5.41], [0.71, 5.46], [0.76, 5.47]], 0.024); Q(0.68, 5.56, 0.032, 300, 1.2, 8);
      L([[0.47, 5.35], [0.36, 5.34], [0.27, 5.29], [0.25, 5.21], [0.3, 5.13], [0.42, 5.11], [0.53, 5.15], [0.64, 5.21], [0.78, 5.23], [0.9, 5.18], [0.98, 5.09], [1.01, 5.03]], 0.04); Q(0.36, 5.255, 0.085, 90, -1.5); M(ring(0.53, 5.265, 0.065), 0.024, 0);
      L([[0.29, 4.88], [0.29, 5], [0.35, 5.1], [0.44, 5.1], [0.5, 5.03], [0.48, 4.95], [0.4, 4.935], [0.345, 4.99], [0.37, 5.05], [0.43, 5.04], [0.42, 4.99]], 0.028); L([[0.6, 5.17], [0.53, 5.1], [0.52, 5], [0.58, 4.925], [0.67, 4.935], [0.71, 5.01], [0.67, 5.075], [0.59, 5.06], [0.59, 5], [0.63, 5.01]], 0.028); Q(0.71, 5.15, 0.045, 100, -1.2, 8); Q(0.87, 5, 0.105, 120, -1.6, 14);
      M(ring(0.36, 4.87, 0.06), 0.022, 0); M(ring(0.71, 4.86, 0.065), 0.022, 0); M(ring(0.99, 4.86, 0.05), 0.022, 0); Q(0.5, 4.87, 0.06, 0, 1.4, 10); Q(0.85, 4.77, 0.09, 60, 1.5); Q(1.03, 4.73, 0.06, 90, 1.3, 9); Q(0.13, 4.89, 0.035, 0, 1.2, 8);
      block(g, t * 1.185, 0, 0.045, 0.1, 4.35, 4.9, I); block(g, t * 1.13, 0, 0.22, 0.14, 4.9, 4.94, I, 'fblrtu'); L([[1.02, 4.94], [1.09, 5.04], [1.1, 4.98], [1.17, 4.95], [1.22, 5], [1.2, 5.05], [1.14, 5.05], [1.14, 5]], 0.022);
      L([[1.21, 4.45], [1.24, 4.55], [1.31, 4.6], [1.36, 4.5], [1.42, 4.42]], 0.04); L([[1.25, 4.72], [1.25, 4.85], [1.35, 4.9], [1.45, 4.84], [1.44, 4.74], [1.35, 4.71], [1.3, 4.77], [1.34, 4.83], [1.39, 4.79]], 0.026); L([[1.42, 4.42], [1.44, 4.56], [1.43, 4.68], [1.5, 4.8], [1.61, 4.84], [1.72, 4.78], [1.74, 4.66], [1.66, 4.57], [1.56, 4.59], [1.53, 4.68], [1.6, 4.74], [1.65, 4.69]], 0.034); Q(1.5, 4.47, 0.06, 180, -1.3, 9); L([[1.72, 4.78], [1.8, 4.72], [1.84, 4.6], [1.92, 4.52], [1.95, 4.4]], 0.032); Q(1.83, 4.47, 0.06, 0, -1.3, 9); } }

  // ---- a leaf in the plane of g, hung at x = 0 and reaching to x = W; its head follows the beam
  const leaf = g => { const W = R - 0.03, top = x => { const q = R - x; return q < 0.62 ? 4.2 + (arch(0.62, 4, 0.5) - 4.24) * (q / 0.62) ** 2 : arch(q, 3.97, 0.5); };
    for (const x of [0.03, 0.53, 0.64, W - 0.03]) upright(g, x, 0.03, top(x), 0.045); for (const x of [0.155, 0.28, 0.405, ...Array.from({ length: 9 }, (_, i) => 0.64 + (i + 1) * (W - 0.67) / 10)]) upright(g, x, 0.02, top(x), 0.028);
    for (const y of [0.17, 1.03, 2.4, 2.63]) rail(g, 0.02, W, y, 0.042); const H = Array.from({ length: 10 }, (_, i) => { const x = 0.02 + (W - 0.02) * i / 9; return [x, top(x)]; }); wire(g, I, H, 0.05, 0.05);
    for (const [y, h] of [[0.5, 0.24], [2.44, 0.19]]) for (let i = 0; i < 13; i++) { const x = i < 3 ? 0.155 + i * 0.125 : 0.64 + (i - 2) * (W - 0.67) / 10, m = y + h / 2; if (x > W - 0.08) continue; for (const q of [1, -1]) for (const [a, b, c, d] of [[y, m, 0.034, 0.018], [m, y + h, 0.018, 0.034]]) g.face([[x - c, a, q * 0.02], [x + c, a, q * 0.02], [x + d, b, q * 0.02], [x - d, b, q * 0.02]], I, { out: [0, 0, q] }); // little balusters
      for (const e of [-1, 1]) wire(g, I, curve([[x + e * 0.03, m + h * 0.42], [x + e * 0.055, m + h * 0.3], [x + e * 0.035, m], [x + e * 0.055, m - h * 0.3], [x + e * 0.03, m - h * 0.42]], 1), 0.014, 0); }
    for (let y = 0.26; y < 1.3; y += 0.092) wire(g, I, ring(0.585, y, 0.036, 6), 0.016, 0); for (let y = 2.48; y < 2.65; y += 0.092) wire(g, I, ring(0.585, y, 0.036, 6), 0.016, 0);
    for (const [a, t] of [[0.64, 1], [W - 0.03, -1]]) { const M = (P, w, d) => wire(g, I, P.map(([x, y]) => [a + t * x, y]), w, d);
      M(curve([[0.06, 1.62], [0.03, 1.53], [0.1, 1.46], [0.03, 1.34], [0.04, 1.18], [0.15, 1.09], [0.29, 1.12], [0.37, 1.25], [0.33, 1.38], [0.24, 1.42], [0.2, 1.34]]), 0.03, 0.04); M(spiral(0.13, 1.33, 0.085, 80, 1.4, 12), 0.026, 0.04); M(spiral(0.17, 1.18, 0.06, 0, -1.4, 10), 0.024, 0); M(spiral(0.28, 1.29, 0.075, 90, -1.4, 11), 0.024, 0); M(curve([[0.33, 1.38], [0.36, 1.5], [0.4, 1.46], [0.38, 1.41]]), 0.02, 0); // the heart of scrolls on the middle rail
      for (const [y, u] of [[2.38, -1], [2.7, 1]]) { M(curve([[0.33, 0.03], [0.2, 0.01], [0.07, 0.06], [0.03, 0.2], [0.09, 0.31], [0.18, 0.29], [0.18, 0.21], [0.11, 0.2]].map(([x, d]) => [x, y + u * d])), 0.03, 0.04); M(spiral(0.2, y + u * 0.11, 0.09, 90 * u, -1.4 * u, 12), 0.024, 0); } } };
  leaf(n.at(-R, 0)); // shut
  leaf(n.at(R, -0.1, 180).at(0, 0, -82)); // folded back into the Old Campus

  // ---- the railings on their low walls: from a pier to each hall, a heavier double post on the way to Street Hall
  const fence = (a, b) => { const L = b - a, m = Math.round(L / 0.145), y = Math.max(land(a, 0), land(b, 0)), g = n.at(a, 0, 0, y); f.box(a + L / 2, 0, L, 0.42, -0.8, y + 0.76, stone, { plain: true, top: false }); f.box(a + L / 2, 0, L, 0.52, y + 0.76, y + 0.88, cope, { plain: true, roof: cope });
    for (const h of [1, 2.36, 2.66]) rail(g, 0, L, h, 0.045); for (let i = 1; i < m; i++) { const x = i * L / m, h = i % 2 ? 2.8 : 2.98; upright(g, x, 0.88, h, 0.03); g.spire(rect(x, 0, 0.055, 0.055), h, h + 0.12, I, { flags: PLAIN }); if (i % 2) wire(g, I, ring(x, 2.52, 0.05), 0.018, 0); else for (const e of [-1, 1]) wire(g, I, curve([[x, 2.4], [x + e * 0.05, 2.47], [x, 2.53], [x + e * 0.05, 2.59], [x, 2.65]], 1), 0.018, 0); } };
  const P1 = R + 1.22; fence(-6.4, -P1); fence(P1, 7.6);
  for (const x of [P1 + 2.4, P1 + 2.55]) { upright(n.at(0, 0, 0, land(x, 0)), x, 0.8, 3.3, 0.06); n.spire(rect(x, 0, 0.13, 0.13), land(x, 0) + 3.3, land(x, 0) + 3.55, I, { flags: PLAIN }); }

  // ---- the service gates north of it, across the corner of the reading room: two timber leaves in iron bands, a round grille where they meet
  { const stone = S(flat('#8c7b77')), cope = S(flat('#83736f')), g = onLand(f, -7.85, 1.7, 43.5), q = g.near, wood = S(flat('#a5866a')), black = S(flat('#2b2d31')), H = 2.95, B = 1.75, post = (h, x, z, w, y) => { h.box(x, z, w, w, -0.6, y, stone, { plain: true, top: false }); h.box(x, z, w + 0.08, w + 0.08, y, y + 0.1, cope, { plain: true }); for (let j = 0.6; j < y; j += 0.6) h.near.band(rect(x, z, w, w), j, 0.018, 0.006, joint, { flags: PLAIN }); };
    for (const t of [-1, 1]) { post(g, t * (B + 0.3), 0, 0.6, H); g.box(t * (B / 2 + 0.01), 0, B - 0.02, 0.09, 0.06, H, wood, { plain: true, roof: black }); for (const [y, h] of [[0.06, 0.5], [0.9, 0.13], [1.6, 0.13], [2.3, 0.13], [2.82, 0.13]]) for (const e of [-1, 1]) block(q, t * (B / 2 + 0.01), e * 0.055, B - 0.02, 0.03, y, y + h, black, e > 0 ? 'ftu' : 'btu'); }
    for (const e of [-1, 1]) { q.face(ring(0, 1.66, 0.6, 20).slice(1).map(([x, y]) => [x, y, e * 0.08]), black, { flags: PLAIN, out: [0, 0, e] }); wire(q, I, ring(0, 1.66, 0.6, 20), 0.07, 0.04, e * 0.09); for (let i = -3; i <= 3; i++) { const h = Math.sqrt(0.34 - (i * 0.15) ** 2); block(q, i * 0.15, e * 0.1, 0.03, 0.03, 1.66 - h, 1.66 + h, stud, e > 0 ? 'flr' : 'blr'); } }
    // the wall beside them, back to the hall
    const w = onLand(f, -9.34, 3.11), n = w.near; post(w, -2.2, 0, 0.42, 2.7); w.box(-1.15, 0, 1.7, 0.36, -0.6, 2, stone, { plain: true, roof: cope }); w.box(-2.2, -1.5, 0.36, 2.6, -0.6, 2, stone, { plain: true, roof: cope });
    for (const y of [2.1, 2.55]) rail(n, -2, -0.3, y, 0.035); for (let i = 0; i < 12; i++) upright(n, -1.94 + i * 0.145, 2, 2.62, 0.024);
    f.pave([[-11.8, 6.2], [-6.6, 6.2], [-6.6, 0.6], [-9.2, 3.1], [-11.8, 3.6]], '#a39f97'); }

  // ---- before it: great square flags of brownstone to the pavement, and beside them a bed of ivy in a stone kerb
  f.pave([[-6.6, 0.2], [2.3, 0.2], [2.3, 6.2], [-6.6, 6.2]], '#8f7468');
  { const tones = ['#b39488', '#a98a7e', '#ba9d90', '#ae9085'].map(c => S(flat(c))), NX = 9, NZ = 6, w = 8.9 / NX, h = 5.9 / NZ; for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const x = -6.6 + i * w, z = 0.25 + j * h; if (z < 0.8 && Math.abs(x + w / 2) > R - 0.2) continue; n.face([[x, z], [x + w - 0.025, z], [x + w - 0.025, z + h - 0.025], [x, z + h - 0.025]].map(([X, Z]) => [X, land(X, Z) + 0.025, Z]), tones[(i * 7 + j * 5 + i * j) % 4], { flags: PLAIN, out: [0, 1, 0] }); } }
  { const [a, b, c, d] = [2.45, 7.35, 0.3, 6.2], N = 5, g = (x, z) => land(x, z); f.pave([[a, c], [b, c], [b, d], [a, d]], null);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const [x, X] = [i, i + 1].map(q => a + (b - a) * q / N), [z, Z] = [j, j + 1].map(q => c + (d - c) * q / N); f.face([[x, g(x, z) + 0.13, z], [X, g(X, z) + 0.13, z], [X, g(X, Z) + 0.13, Z], [x, g(x, Z) + 0.13, Z]], ivy, { out: [0, 1, 0] }); }
    for (const [p, q, side] of [[[a, c], [a, d], 0], [[a, d], [b, d], 1]]) { const m = 3; for (let i = 0; i < m; i++) { const at = u => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], [u, v] = [at(i / m), at((i + 1) / m)], x = (u[0] + v[0]) / 2, z = (u[1] + v[1]) / 2; f.box(x, z, side ? v[0] - u[0] + 0.16 : 0.16, side ? 0.16 : v[1] - u[1], g(x, z) - 0.3, g(x, z) + 0.19, kerb, { plain: true, roof: kerb }); } } }
}
