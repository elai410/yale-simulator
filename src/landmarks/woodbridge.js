// Woodbridge Hall (Howells & Stokes, 1901), where Yale's president has his office: a small palace of pale limestone on Hewitt
// Quadrangle. Giant Ionic pilasters in pairs, a pediment over the arched window and the door, founders' names round the frieze, a
// balustrade before a low roof. Measured off photographs fitted to the 2023 laser scan; the ends follow the architects' own drawing,
// the back is kept plain (no photograph shows it).
import { ngon, rect } from '../landmark-kit.js';
import { bar, classical, each, on } from './bicentennial-parts.js';

export const name = 'Woodbridge Hall', replaces = ['w212496510', 'm4811']; // the hall, the low room behind it
export function build(k) {
  const F = k.F, UP = [0, 1, 0], DN = [0, -1, 0], solid = { plain: true }, flat = { flags: F.TRIM }, st = (wall, o = {}) => k.style('limestone', { win: { type: 'none' }, base: null, cornice: null, crenel: 0, mat: 'plain', roofMat: 'flat', wall, trim: '#e4dacb', roof: wall, ...o });
  const stone = st('#dcd2c2'), rust = st('#d2c8b8', { mat: 'ashlar' }), carved = st('#c2b7a5', { trim: '#c6bbaa' }), ink = st('#a69a86', { trim: '#a69a86' }), roof = st('#9aa5a6', { trim: '#8f9a9b' }), pane = st('#4c4b49', { trim: '#3f3f40', glass: '#424b55', win: { type: 'sash' } });
  const round = st('#4c4b49', { trim: '#dcd2c2', glass: '#424b55', win: { type: 'arched' } }), leaf = st('#474d55', { trim: '#3b4148' }), iron = st('#3b3c3d', { trim: '#3b3c3d' }), brass = st('#b4934f', { trim: '#b4934f' }), steps = st('#bab5ac', { trim: '#c4bfb6' }), lamp = st('#f0dcae', { trim: '#f0dcae', doorCol: '#ffd58a' }), blue = st('#2f4668', { trim: '#2f4668' });
  k.home(59, -75); const w = k.at(59.59, -74.91, -119.83, 0), c = w.at(0, 7.15), { under, slab, sweep, glass, surround, small, balusters, raking, garland, drop, write, modillions } = classical(k, { stone, rust, carved, pane }); // w: the middle of the hall, looking out to the plaza; c: its centre bay

  // ---- walls, plinth and sill string; the doorway is a real recess
  const X = 12.2, Z = 6.8, C = 4.66, ring = [[0, -Z], [-X, -Z], [-X, Z], [-C, Z], [-C, 7.15], [C, 7.15], [C, Z], [X, Z], [X, -Z], [0, -Z]], round_ = [[1.36, 7.15], ...ring.slice(5, 9), ...ring.slice(1, 5), [-1.36, 7.15]];
  each(ring, (a, b, i) => { if (i !== 4) w.wall(a, b, -1.5, 9.05, rust, solid); });
  for (const t of [-1, 1]) { c.wall(...[[t * C, 0], [t * 0.96, 0]].sort((a, b) => a[0] - b[0]), -1.5, 9.05, rust, solid); c.face([[t * 0.96, 0.72, 0], [t * 0.96, 4.32, 0], [t * 0.96, 4.32, -0.5], [t * 0.96, 0.72, -0.5]], stone, { ...flat, out: [-t, 0, 0] }); }
  c.wall([-0.96, 0], [0.96, 0], 4.32, 9.05, rust, solid); c.face([[-0.96, 4.32, 0], [0.96, 4.32, 0], [0.96, 4.32, -0.5], [-0.96, 4.32, -0.5]], stone, { ...flat, out: DN });
  sweep(w, round_, [[0.34, -1.5], [0.34, 0.52], [0.28, 0.6], [0.28, 0.85], [0, 0.93]], rust, {}); sweep(w.near, round_, [[0, 1.36], [0.1, 1.4], [0.1, 1.5], [0, 1.54]], stone);

  // ---- the entablature and its brackets, the gutter, the balustrade, the roof
  const eaves = [...ring.slice(6, 9), ...ring.slice(1, 4)];
  sweep(w, ring, [[0, 8.98], [0.2, 8.98], [0.2, 9.3], [0.27, 9.4], [0.2, 9.42], [0.2, 10.2], [0.27, 10.26], [0.27, 10.5], [0.6, 10.5], [0.6, 10.72]], stone); sweep(w, eaves, [[0.6, 10.72], [0.72, 11], [0.14, 11.06], [0.14, 11.26], [-0.3, 11.26]], stone);
  each(ring, (a, b, i) => { const [g, L] = on(w.near, a, b); if (L > 1 && i && i < 8) modillions(g, -L / 2 + (i === 6 ? 0.4 : 0), L / 2 - (i === 2 ? 0.4 : 0), 0.56, 0.12, [[10.28, 0.26], [10.33, 0.53], 10.51]); });
  sweep(w, eaves, [[-0.26, 11.74], [0.1, 11.74], [0.13, 11.98], [-0.29, 11.98], [-0.26, 11.74]], stone);
  const rail = (g, a, parts) => { let x = a; for (const [L, open] of parts) { if (open) balusters(g.near, x, x + L, 11.26, 11.76, -0.08, false, false); else g.box(x + L / 2, -0.08, L, 0.34, 11.26, 11.75, stone, { ...solid, top: false }); x += L; } }, RAIL = [[1.9, 0], [2.25, 1], [1.07, 0], [2.24, 1]];
  rail(w.at(0, Z), -X, RAIL); rail(w.at(0, Z), 4.74, [...RAIL].reverse()); for (const t of [-1, 1]) rail(w.at(t * X, 0, t * 90), -Z, [[1.9, 0], [2.55, 1], [1.07, 0], [2.56, 1], [1.07, 0], [2.55, 1], [1.9, 0]]); w.box(0, -Z + 0.08, X * 2, 0.34, 11.26, 11.75, stone, { ...solid, top: false });
  w.box(0, Z - 0.08, 9.48, 0.46, 10.8, 12, stone, solid); // (what the pediment leans against; the balustrade ends in it)
  w.cap(rect(0, 0, X * 2 - 0.5, Z * 2 - 0.5), 11.12, roof); w.loft(rect(0, 0, 22.4, 11.6), 11.12, rect(0, 0, 16, 6.2), 12.88, roof, { top: true }); w.box(7, -0.2, 1.4, 1.4, 12.85, 13.7, roof, solid);

  // ---- the pediment: raking cornice on a plain field
  { const top = x => 13.03 - Math.abs(x) * 0.3907, q = c.near; raking(c, 5.35, 13.03, 0.3907, 10.73, [[0.2, -0.98], [0.27, -0.92], [0.27, -0.62], [0.6, -0.62], [0.6, -0.36], [0.72, 0]]); c.face([[-5.26, 10.72, 0.6], [5.26, 10.72, 0.6], [5.26, 10.72, 0.1], [-5.26, 10.72, 0.1]], stone, { ...flat, out: UP });
    for (const t of [-1, 1]) c.face([[t * 5.35, top(5.35), 0.72], [0, 13.03, 0.72], [0, 13.03, -4.4], [t * 5.35, top(5.35), -4.4]], roof, { flags: F.ROOF, out: UP });
    for (let i = -6; i < 7; i++) { const V = (e, y, z) => [i * 0.56 + e * 0.12, top(i * 0.56 + e * 0.12) + y, z]; q.face([V(-1, -0.88, 0.53), V(1, -0.88, 0.53), V(1, -0.61, 0.53), V(-1, -0.61, 0.53)], stone, { ...flat, out: [0, 0, 1] }); q.face([V(-1, -0.93, 0.26), V(1, -0.93, 0.26), V(1, -0.88, 0.53), V(-1, -0.88, 0.53)], stone, { ...flat, out: DN }); for (const e of [-1, 1]) q.face([V(e, -0.93, 0.26), V(e, -0.88, 0.53), V(e, -0.61, 0.53), V(e, -0.61, 0.26)], stone, { ...flat, out: [e, 0, 0] }); } }

  // ---- giant pilasters: scrolls at the corners of the capital, a mask between them
  const pilaster = (g, x) => { const q = g.near; g.box(x, 0.1, 0.92, 0.2, 0.85, 8.98, stone, { ...solid, top: false, sides: i => i === 2 ? false : null }); q.box(x, 0.14, 1.1, 0.28, 0.84, 1.04, stone, flat); q.loft(rect(x, 0.12, 1.04, 0.26), 1.04, rect(x, 0.1, 0.92, 0.21), 1.25, stone, flat);
    q.box(x, 0.15, 1.12, 0.3, 8.84, 8.99, stone, { ...flat, top: false }); q.cap(rect(x, 0.15, 1.12, 0.3), 8.84, stone, { ...flat, up: false }); q.box(x, 0.13, 0.42, 0.26, 8.5, 8.84, carved, { ...flat, top: false }); q.face([[x - 0.46, 8.4, 0.225], [x + 0.46, 8.4, 0.225], [x + 0.46, 8.5, 0.225], [x - 0.46, 8.5, 0.225]], carved, { ...flat, out: [0, 0, 1] });
    for (const t of [-1, 1]) { const V = ngon(x + t * 0.4, 8.63, 0.2, 10), E = ngon(x + t * 0.4, 8.63, 0.07, 6); q.face(V.map(([a, b]) => [a, b, 0.31]), stone, { ...flat, out: [0, 0, 1] }); q.face(E.map(([a, b]) => [a, b, 0.33]), carved, { ...flat, out: [0, 0, 1] }); V.forEach((a, i) => { const b = V[(i + 1) % 10]; q.face([[...a, 0.31], [...b, 0.31], [...b, 0.1], [...a, 0.1]], stone, { ...flat, out: [a[0] + b[0] - 2 * (x + t * 0.4), a[1] + b[1] - 17.26, 0] }); }); } };
  for (const t of [-1, 1]) { for (const x of [3, 4.18]) pilaster(c, t * x); for (const x of [10.43, 11.67]) pilaster(w.at(0, Z), t * x); for (const x of [-6.27, -5.03, 5.03, 6.27]) pilaster(w.at(t * X, 0, t * 90), x); }

  // ---- windows
  const low = (g, x) => { glass(g, x, 1.52, 0.05, 1.32, 2.36, pane, 0.9); surround(g, x, 1.52, 1.32, 2.36, 0.3, 0.14, false); }, high = (g, x) => { const q = g.near; glass(g, x, 5.52, 0.05, 1.32, 2.81, pane, 0.9); surround(g, x, 5.52, 1.32, 2.81, 0.3, 0.14, false); slab(q, x, 0.13, 2.3, 0.26, 5.38, 5.52); for (const t of [-1, 1]) slab(q, x + t * 0.95, 0.09, 0.2, 0.18, 5.08, 5.38); };
  for (const t of [-1, 1]) { for (const x of [5.72, 8.73]) { low(w.at(0, Z), t * x); high(w.at(0, Z), t * x); }
    const e = w.at(t * X, 0, t * 90), q = e.near; for (const x of [-2.9, 0, 2.9]) low(e, x); for (const x of [-2.9, 2.9]) high(e, x); // the ends: a carved shield between the upper windows
    for (const [r, z, s] of [[0.62, 0.12, stone], [0.4, 0.17, carved]]) { const O = ngon(0, 0, r, 12).map(([a, v]) => [a, 7 + v * 1.35]); q.face(O.map(([a, v]) => [a, v, z]), s, { ...flat, out: [0, 0, 1] }); O.forEach((a, i) => { const b = O[(i + 1) % 12]; q.face([[...a, z], [...b, z], [...b, 0], [...a, 0]], s, { ...flat, out: [a[0] + b[0], a[1] + b[1] - 14, 0] }); }); } }
  const b = w.at(0, -Z, 180); for (const t of [-1, 1]) { for (const x of [5.7, 9.5]) small(b, t * x, 1.52, 1.3, 2.3); for (const x of [1.9, 5.7, 9.5]) small(b, t * x, 5.6, 1.3, 2.5); }
  w.box(0, -9.4, 7, 5.2, -1.5, 3.8, rust, { ...solid, roof, sides: j => j ? null : false }); w.near.band(rect(0, -9.4, 7, 5.2), 3.5, 0.32, 0.12, stone); for (const x of [-1.8, 1.8]) small(w.at(0, -12, 180), x, 1, 1.2, 1.9);

  // ---- the centre bay: door, balcony, arched window under a fan of stones, garlands, inscriptions
  const n = c.near; c.face([[-0.96, 0.72, -0.45], [0.96, 0.72, -0.45], [0.96, 3.24, -0.45], [-0.96, 3.24, -0.45]], leaf, { out: [0, 0, 1] }); for (const t of [-1, 1]) { for (const [y0, y1] of [[0.92, 1.42], [1.56, 1.96], [2.1, 3.02]]) n.face([[t * 0.14, y0, -0.42], [t * 0.82, y0, -0.42], [t * 0.82, y1, -0.42], [t * 0.14, y1, -0.42]], leaf, { ...flat, out: [0, 0, 1] }); n.box(t * 0.07, -0.42, 0.05, 0.08, 1.66, 1.9, brass, flat); } // a double door with three panels in each leaf
  n.box(0, -0.16, 0.2, 0.2, 3.72, 4.06, lamp, { flags: F.GLOW, sides: j => j === 2 ? false : null }); n.spire(rect(0, -0.16, 0.3, 0.3), 4.06, 4.2, iron, flat); slab(n, 0, -0.16, 0.26, 0.26, 3.66, 3.72, iron); bar(n, [0, 4.15, -0.16], [0, 4.33, -0.16], 0.03, iron); // the lantern
  c.box(0, -0.42, 1.92, 0.16, 3.2, 3.42, iron, flat); glass(c, 0, 3.42, -0.42, 1.92, 0.92, pane, 0.8); c.face([[-0.96, 0.72, 0], [0.96, 0.72, 0], [0.96, 0.72, -0.5], [-0.96, 0.72, -0.5]], steps, { ...flat, out: UP });
  surround(c, 0, 0.72, 1.92, 3.6, 0.4, 0.12, false); for (const t of [-1, 1]) { c.box(t * 1.66, 0.12, 0.52, 0.24, 0.72, 4.83, stone, { ...solid, top: false }); n.box(t * 1.66, 0.16, 0.62, 0.32, 0.72, 0.98, stone, flat); slab(n, t * 1.66, 0.16, 0.62, 0.32, 4.68, 4.82); }
  c.box(0, 0.12, 3.88, 0.24, 4.82, 5.34, stone, { ...solid, top: false }); under(n, rect(0, 0.12, 3.88, 0.24), 4.82); sweep(n, [[-1.94, 0], [-1.94, 0.24], [1.94, 0.24], [1.94, 0]], [[0, 5.3], [0.08, 5.34], [0.08, 5.42], [0.34, 5.48], [0.34, 5.57], [0.4, 5.65], [-0.24, 5.66]], stone); write(n, 'MDCCCCI', 0, 4.94, 0.29, ink, 0.27, 1.1);
  c.box(0, 0.26, 4.12, 0.52, 5.62, 5.92, stone, solid); for (const t of [-1, 1]) c.box(t * 1.75, 0.36, 0.62, 0.28, 5.9, 6.32, stone, solid); balusters(n, -1.42, 1.42, 5.92, 6.34, 0.36, false, false); n.box(0, 0.36, 4.24, 0.36, 6.32, 6.43, stone, flat); n.cap(rect(0, 0.36, 4.24, 0.36), 6.32, stone, { ...flat, up: false });
  c.open(0, 6.3, 0, 1.2, 1.57, round, { rise: 0.6, m: 0.12, proud: 0.06 }); const V = (a, r, z) => [Math.sin(a) * r, 7.27 + Math.cos(a) * r, z];
  for (let i = 0; i < 12; i++) { const a = (i / 12 - 0.5) * Math.PI, e = (i / 12 - 5 / 12) * Math.PI, m = (a + e) / 2, u = (e - a) * 0.31, out = V(m, 1, 0).map((v, j) => v - (j === 1 ? 7.27 : 0)), Q = (r0, r1, z0, z1, s, p = a, q = e) => n.face([V(p, r0, z0), V(q, r0, z0), V(q, r1, z1), V(p, r1, z1)], s, { ...flat, out: r0 === r1 ? out : [0, 0, 1] });
    Q(0.72, 1.34, 0.05, 0.05, carved); Q(1.34, 1.52, 0.16, 0.16, stone); Q(1.52, 1.52, 0.16, 0, stone); n.face([V(a, 1.34, 0.16), V(e, 1.34, 0.16), V(e, 1.34, 0.05), V(a, 1.34, 0.05)], stone, { ...flat, out: out.map(v => -v) });
    Q(0.78, 1.28, 0.14, 0.14, stone, m - u, m + u); for (const t of [-1, 1]) n.face([V(m + t * u, 0.78, 0.14), V(m + t * u, 1.28, 0.14), V(m + t * u, 1.28, 0.05), V(m + t * u, 0.78, 0.05)], stone, { ...flat, out: [t * Math.cos(m), -t * Math.sin(m), 0] }); }
  for (const t of [-1, 1]) { n.box(t * 1.14, 0.1, 0.9, 0.2, 7.17, 7.3, stone, flat); n.box(t * 1.11, 0.04, 0.78, 0.08, 6.43, 7.17, stone, { ...flat, top: false }); n.box(t * 2.23, 0.03, 0.45, 0.06, 7.14, 8.04, stone, flat); glass(c, t * 2.23, 7.2, 0.11, 0.33, 0.78, pane, 1); garland(c, t * 1.3, t * 2.42, 8.9, 0.42, 0.1); garland(c, t * 0.42, t * 1.24, 8.9, 0.16, 0.06); drop(c, t * 2.44, 8.95, 0.7, 0.15); drop(c, t * 1.27, 8.95, 0.58, 0.14); }
  n.box(0, 0.07, 0.7, 0.14, 8.8, 8.96, carved, { ...flat, top: false });
  write(n, 'WOODBRIDGE', -1.33, 9.6, 0.25, ink, 0.42, 1.28); write(n, 'HALL', 2.62, 9.6, 0.25, ink, 0.42, 1.28); for (const x of [-4.2, 1.34, 4.2]) write(n, '.', x, 9.6, 0.25, ink, 0.42);
  { const f = w.near.at(0, Z); write(f, 'WEBB', -6.6, 9.6, 0.25, ink, 0.42, 1.28); write(f, 'NOYES', 6.5, 9.6, 0.25, ink, 0.42, 1.28); for (const x of [-8.2, -5.2, 5.1, 7.8]) write(f, '.', x, 9.6, 0.25, ink, 0.42); } // (the names further out are hidden behind branches in every photograph)
  n.box(1.72, 0.26, 0.46, 0.06, 2.25, 2.8, blue, flat);

  // ---- five steps between curved walls with stone balls
  const Q = a => [2.47 + 1.9 * (1 - Math.cos(a)), 7.2 + 2.15 * Math.sin(a)], q = z => Q(Math.asin(Math.min(1, (z - 7.2) / 2.15)))[0], H = Math.PI / 2;
  for (let i = 0; i < 5; i++) { const z0 = i ? 7.62 + i * 0.33 : 7.15, z1 = 7.95 + i * 0.33, a = i ? q(z0) : 2.47; w.prism([[-q(z1), z1], [q(z1), z1], [a, z0], [-a, z0]], -1.5, 0.72 - i * 0.15, steps, { ...solid, sides: j => j === 0 ? null : false }); }
  for (const t of [-1, 1]) {
    for (let i = 0; i < 6; i++) { const P = (j, d, y) => { const a = j / 6 * H, p = Q(a); return [t * (p[0] + d * Math.sin(H - a)), y, p[1] - d * Math.cos(H - a)]; }, h = j => 0.7 + 0.62 * (1 - j / 6) ** 1.5, m = Q((i + 0.5) / 6 * H), o = [t * Math.cos((i + 0.5) / 6 * H), 0, -Math.sin((i + 0.5) / 6 * H)];
      for (const e of [-1, 1]) { w.face([P(i, e * 0.14, -1.5), P(i + 1, e * 0.14, -1.5), P(i + 1, e * 0.14, h(i + 1) - 0.1), P(i, e * 0.14, h(i) - 0.1)], stone, { out: o.map(v => v * e) }); w.near.face([P(i, e * 0.2, h(i) - 0.1), P(i + 1, e * 0.2, h(i + 1) - 0.1), P(i + 1, e * 0.2, h(i + 1)), P(i, e * 0.2, h(i))], stone, { ...flat, out: o.map(v => v * e) }); }
      w.face([P(i, -0.2, h(i)), P(i + 1, -0.2, h(i + 1)), P(i + 1, 0.2, h(i + 1)), P(i, 0.2, h(i))], stone, { ...flat, out: UP }); }
    const g = w.near; w.box(t * 2.47, 7.42, 0.42, 0.42, 0.6, 1.36, stone, solid); g.box(t * 2.47, 7.42, 0.52, 0.52, 1.36, 1.46, stone, flat); g.ball(t * 2.47, 7.42, 1.64, 0.2, stone, { ...flat, n: 10, m: 6 });
    w.box(t * 4.4, 9.36, 0.56, 0.56, -1.5, 0.72, stone, solid); g.box(t * 4.4, 9.36, 0.68, 0.68, 0.72, 0.84, stone, flat); g.ball(t * 4.4, 9.36, 1.05, 0.22, stone, { ...flat, n: 10, m: 6 }); g.lathe(t * 4.4, 9.62, [[0.1, 0], [0.26, 0.12], [0.33, 0.3], [0.36, 0.42], [0, 0.4]], carved, { n: 6, from: -90, to: 90, ...flat }); // a bowl of stone on its front
    for (const [z, y] of [[7.7, 0.72], [9.2, 0.05]]) bar(g, [t * 0.97, y - 0.2, z], [t * 0.97, y + 0.92, z], 0.05, iron); bar(g, [t * 0.97, 1.64, 7.7], [t * 0.97, 0.97, 9.2], 0.06, iron);
  }
}
