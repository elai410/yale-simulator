// The Bicentennial Buildings (Carrere & Hastings, 1901): University Commons, now the Schwarzman Center, along Grove Street; Woolsey Hall
// along College Street; and between them, turned to the street corner, the domed Memorial Rotunda with its ring of eight columns. In
// front of Commons stands the colonnade of 1927 for Yale's dead of the First World War, the names of its battles on the frieze. One
// entablature runs round all of it. Measured off the 2023 laser scan and photographs, corrected for perspective.
import { rect } from '../landmark-kit.js';
import { bar, classical, each, on } from './bicentennial-parts.js';

export const name = 'Bicentennial Buildings', replaces = ['w139759935', 'w363426802']; // Woolsey Hall with the rotunda, Commons
const RAD = Math.PI / 180, ARCH = 12.58, GUT = 16.3; // the foot of the architrave, the flat roofs behind the parapet
// the entablature, from the foot of the architrave to the coping: [how far it stands out, height]
const ENT = [[0, ARCH], [0.08, ARCH], [0.08, 13.3], [0.2, 13.42], [0.03, 13.42], [0.03, 14.42], [0.2, 14.6], [0.2, 14.96], [0.9, 14.96], [0.9, 15.16], [1.04, 15.36], [0, 15.5], [0, 16.46], [0.09, 16.46], [0.09, 16.7], [-0.5, 16.7]];
export function build(k) {
  const F = k.F, UP = [0, 1, 0], DN = [0, -1, 0], st = (wall, o = {}) => k.style('limestone', { win: { type: 'none' }, base: null, cornice: null, crenel: 0, mat: 'plain', roofMat: 'flat', wall, trim: '#e5ddcd', roof: wall, ...o });
  const stone = st('#dbd3c3'), rust = st('#d3cab8', { mat: 'ashlar' }), flute = st('#dfd7c8', { mat: 'ribs' }), shade = st('#c9bfac', { trim: '#d3c9b7' }), carved = st('#c4b9a4', { trim: '#c4b9a4' }), baluster = st('#bdb29d', { mat: 'ribs' }), roof = st('#bdb9b0', { roof: '#aab4b9', roofMat: 'metal', trim: '#8c969b' });
  const lead = st('#a5b0b5', { mat: 'ashlar', trim: '#879196' }), ink = st('#a0947d', { trim: '#a0947d' }), iron = st('#3b3a38', { trim: '#3b3a38' }), pane = st('#55534f', { trim: '#5a5752', glass: '#424b55', win: { type: 'sash' } }), door = st('#3f3a35', { trim: '#5a5248', doorCol: '#453d36', win: { type: 'door' } });
  const solid = { plain: true }, flat = { flags: F.TRIM };
  k.home(124, -120); const o = k.at(123.84, -120.13, -29.24, 0), r = o.at(0, 0, 135), c = o.at(0, 0, -45); // r looks out of the rotunda to the street corner, c back over the plaza
  const { under, sweep, turned, column, pilaster, glass, surround, small, balusters, balcony, pediment, swag, arched, write, modillions } = classical(k, { stone, rust, flute, carved, pane });

  // ---- the walls round the corner, and one entablature over all of them
  const S = [[-86.4, 10.9], [-86.4, 16.35], [-22.7, 16.35], [-16.4, 22.65], [-16.4, 51.6], [-16.7, 51.6], [-16.7, 60.4], [16.7, 60.4], [16.7, 51.6], [16.4, 51.6], [16.4, 22.3], [16.7, 22.3], [16.7, 14.6], [11, 14.6], [11, 8.3], [1.6, 8.3]], G = [[-8.4, -1.6], [-8.4, -11.1], [-15.3, -11.1], [-15.3, -16.9], [-22.5, -16.9], [-22.5, -8]]; // round the plaza and Woolsey Hall to the rotunda; from the rotunda to Commons
  for (const [p, lo] of [[[...S.slice(0, 15), [7, 8.3]], 14.1], [[[-8.4, -7], ...G.slice(1)], 16]]) {
    sweep(o, p, [...ENT, [-0.5, lo]], stone); sweep(o.near, p, [[0.08, 12.95], [0.13, 12.95], [0.13, 13.28], [0.08, 13.28]], stone);
    each(p, (a, b, i) => { if (a[1] > 60 && b[1] > 60) return; const [g, L] = on(o, a, b), inner = (e, s) => e && ((e[0] - (s < 0 ? a : b)[0]) * (a[1] - b[1]) + (e[1] - (s < 0 ? a : b)[1]) * (b[0] - a[0])) / L > 0.3 ? 1 : 0.05, x0 = inner(p[i - 1], -1) - L / 2, x1 = L / 2 - inner(p[i + 2], 1); modillions(g.near, x0, x1, 0.74, 0.15, [[14.68, 0.2], [14.74, 0.82], 14.96]); });
  }
  const STRING = [[0, 4.08], [0.14, 4.16], [0.14, 4.34], [0, 4.42]], PLINTH = [[0.12, -1.5], [0.12, 0.36], [0, 0.44]];
  for (const p of [S.slice(3), G]) { sweep(o.near, p, STRING, stone); sweep(o, p, PLINTH, rust, {}); }
  const pavilion = (a, b) => { const [g, L] = on(o, a, b); g.wall([-L / 2, 0], [L / 2, 0], -1.5, ARCH, rust, solid); g.box(0, 0.05, 3.1, 0.1, 5.1, 12.45, stone, { ...solid, top: false }); const q = g.at(0, 0.1); glass(q, 0, 5.95, 0.05, 1.5, 2.6); surround(q, 0, 5.95, 1.5, 2.6); pediment(q, 9.6, 2.9, 0.62); balcony(q, 4.8, 3); q.near.box(0, 0.06, 1.7, 0.12, 10.95, 12.25, carved, flat); q.near.cap(rect(0, 0.06, 1.7, 0.12), 10.95, carved, { ...flat, up: false }); glass(g, 0, 0.9, 0.06, 0.95, 2.35, door); surround(g, 0, 0.9, 0.95, 2.35, 0.2, 0.1, false); };
  for (const [a, b, c, d] of [S.slice(11, 15).reverse(), G.slice(1, 5)]) { // the same three walls on either side of the rotunda
    const out = (p, q) => p[0] > 0 ? on(o, q, p) : on(o, p, q); // (S runs towards the rotunda, G away from it)
    { const [g, L] = out(a, b); arched(g, -L / 2, L / 2, -1.5, 1, 2.2, 5.15, 11, ARCH); }
    { const [g, L] = out(b, c); g.wall([-L / 2, 0], [L / 2, 0], -1.5, ARCH, rust, solid); g.box(0.2, 0.03, 3.3, 0.06, 5.5, 12.2, stone, solid); for (const [x, y, w, h] of [[-1.5, 5.5, 0.14, 6.7], [1.9, 5.5, 0.14, 6.7], [0.2, 5.5, 3.26, 0.14], [0.2, 12.06, 3.26, 0.14]]) g.near.box(x, 0.07, w, 0.14, y, y + h, stone, flat); small(g, 0.3, 1.2, 0.95, 2.1); }
    if (c[0] > 0) pavilion(d, c); else pavilion(c, d);
  }
  pavilion(S[5], S[6]); pavilion(S[7], S[8]); // (Woolsey Hall's far ends: taken to match the near ones)
  for (const i of [4, 6, 8, 10]) o.wall(S[i], S[i + 1], -1.5, ARCH, rust, solid); o.wall(S[14], S[15], -1.5, ARCH + 0.4, rust, solid); o.wall(G[0], G[1], -1.5, ARCH + 0.4, rust, solid); o.wall(G[4], G[5], 10, ARCH, rust, solid);

  // ---- the rotunda: a ring of eight columns on pedestals before a round wall, broad steps, the dome of lead on its drum
  const front = { from: -95, to: 95, n: 20, ...flat }, facets = { from: -129.375, to: 129.375, n: 23 }, bays = [-3, -2, -1, 0, 1, 2, 3];
  // five broad steps up to a landing; from there three more to each door, cut into the plinth that carries the columns (steps and landing measured on the state's aerial photo of 2023)
  const LAND = -0.58, PORCH = -0.16, flight = (R, foot, n, rise) => [[R, foot - 0.6], ...Array.from({ length: n }, (_, i) => [[R - i * 0.33, foot + (i + 1) * rise], [R - (i + 1) * 0.33, foot + (i + 1) * rise]]).flat()];
  r.lathe(0, 0, [...flight(15.63, LAND - 0.85, 5, 0.17), [12.2, LAND]], carved, { ...front, n: 26 }); r.lathe(0, 0, [[11.69, PORCH], [8.5, PORCH]], carved, front);
  for (const b of [-90, -45, 0, 45, 90]) r.lathe(0, 0, flight(12.35, LAND, 3, 0.14), carved, { from: b - 7, to: b + 7, n: 2, ...flat });
  for (const [a, b] of [[-83.57, -51.43], [-38.57, -6.43], [6.43, 38.57], [51.43, 83.57]]) r.lathe(0, 0, [[12.38, LAND - 0.3], [12.38, 0.22], [12.3, 0.3], [11.2, 0.3], [11.2, PORCH]], rust, { from: a, to: b, n: 6 });
  for (const b of [-45, 0, 45]) for (const t of [-1, 1]) { // a railing on either side of each door's steps
    const q = r.near.at(0, 0, b), P = [[1.6, LAND - 0.85, 15.75], [1.45, LAND, 14.2], [1.0, LAND, 12.5], [0.96, PORCH, 11.5]].map(([x, y, z]) => [t * x, y, z]), up = ([x, y, z]) => [x, y + 0.92, z];
    for (const p of P) bar(q, [p[0], p[1] - 0.3, p[2]], up(p), 0.05, iron); each(P, (a, b) => bar(q, up(a), up(b), 0.06, iron)); }
  r.lathe(0, 0, [[8.6, -0.5], [8.6, 4.4]], rust, facets); r.lathe(0, 0, [[8.6, 4.4], [8.6, 13]], shade, facets); r.near.lathe(0, 0, [[8.6, 4.36], [8.76, 4.44], [8.76, 4.62], [8.6, 4.7]], stone, { ...facets, ...flat });
  r.lathe(0, 0, [[8.5, 12.95], [10.6, 12.95], [10.6, ARCH], ...ENT.slice(1).map(([d, y]) => [11.8 + d, y]), [11.3, GUT], [8.8, GUT]], stone, front); for (const t of [-1, 1]) r.lathe(0, 0, [[8.5, 12.95], [10.6, 12.95], [10.6, ARCH], [11.8, ARCH]], stone, { from: t * 98 - 3, to: t * 98 + 3, n: 1, ...flat }); for (const t of [-1, 1]) r.lathe(0, 0, [[8.4, 12.95], [11.6, 12.95]], stone, { from: t * 113 - 12, to: t * 113 + 12, n: 2, ...flat }); // (its ceiling runs on into the corners) r.near.lathe(0, 0, [[11.88, 12.95], [11.93, 12.95], [11.93, 13.28], [11.88, 13.28]], stone, front);
  for (let i = -26; i <= 26; i++) { const q = r.near.at(0, 0, i * 3.46), w = 0.15, z = z => 11.8 + z; for (const t of [-1, 1]) q.face([[t * w, 14.68, z(0.2)], [t * w, 14.74, z(0.82)], [t * w, 14.96, z(0.82)], [t * w, 14.96, z(0.2)]], stone, { ...flat, out: [t, 0, 0] }); q.face([[-w, 14.74, z(0.82)], [w, 14.74, z(0.82)], [w, 14.96, z(0.82)], [-w, 14.96, z(0.82)]], stone, { ...flat, out: [0, 0, 1] }); q.face([[-w, 14.68, z(0.2)], [w, 14.68, z(0.2)], [w, 14.74, z(0.82)], [-w, 14.74, z(0.82)]], stone, { ...flat, out: DN }); }
  for (let i = 0; i < 8; i++) { const q = r.at(0, 0, (i - 3.5) * 22.5); q.box(0, 11.2, 1.75, 1.75, -1.5, 1.36, stone, { ...solid, top: false }); q.box(0, 11.24, 2.08, 2.17, LAND - 0.3, 0.3, rust, solid); q.box(0, 11.2, 1.95, 1.95, 1.36, 1.55, stone, flat); under(q.near, rect(0, 11.2, 1.95, 1.95), 1.36); column(q, 0, 11.2, 1.55, ARCH, 0.57); }
  for (const i of bays) {
    const q = r.at(0, 0, i * 22.5), w = q.at(0, 8.56), up = i % 2 === 0; // on the wall of this bay
    for (const x of [-0.78, 0.78]) q.near.face([[x - 0.6, 15.86, 11.86], [x + 0.6, 15.86, 11.86], [x + 0.6, 16.4, 11.86], [x - 0.6, 16.4, 11.86]], baluster, { out: [0, 0, 1], flags: F.PLAIN | F.ROUND, uv: [0, 1, 1, 0].map((u, j) => [u * 1.8, j > 1 ? 1 : 0, 9, 0]) }); // openwork in the parapet
    if (Math.abs(i) % 2) { q.box(0, 11.55, 2.9, 0.6, -1.5, 0.5, stone, solid); balusters(q.near, -1.42, 1.42, 0.5, 1.16, 11.55); }
    if (i === 0) { glass(w, 0, -0.36, 0.06, 1.8, 3.75, door); surround(w, 0, -0.36, 1.8, 3.75, 0.3, 0.14, false); w.near.loft(rect(0, 0.2, 0.4, 0.4), 3.35, rect(0, 0.3, 0.5, 0.6), 4.3, stone, flat); under(w.near, rect(0, 0.2, 0.4, 0.4), 3.35); } else glass(w, 0, i % 2 ? 1.2 : -0.36, 0.06, i % 2 ? 0.66 : 1.2, i % 2 ? 2.1 : 3.5, up ? door : pane);
    if (up) { glass(w, 0, 5.95, 0.06, 1.5, 2.6); surround(w, 0, 5.95, 1.5, 2.6); pediment(w, 9.6, 2.9, 0.62); balcony(w, 4.62, 3.1); swag(w, 12, 1.9); } else if (Math.abs(i) === 3) glass(w, 0, 5.2, 0.06, 0.62, 1.7);
  }
  r.lathe(0, 0, [[9.2, GUT], [9.2, 17.3], [8.98, 17.5], [8.98, 18.85], [9.25, 19.05], [9.25, 19.25], [8.9, 19.3]], stone, { n: 26, ...flat }); r.lathe(0, 0, [[9.1, 19.25], [9.1, 19.6], [8.8, 19.85], [8.8, 20.35], [8.5, 20.6], [8.5, 21.05], [8.15, 21.35]], lead, { n: 26, ...flat });
  const shell = Array.from({ length: 9 }, (_, i) => { const t = i * 8.85 * RAD; return [8.15 * Math.cos(t), 21.35 + 9.35 * Math.sin(t)]; }); turned(r, 0, 0, shell, lead, 26, 75.6);
  for (let i = 0; i < 8; i++) { const q = r.at(0, 0, 22.5 + i * 45); each(shell, ([a, ya], [b, yb], j) => { const w = 0.52 - j * 0.03, v = w - 0.03, P = (x, d, y, e) => [x, y + e * y / 60, d + e], h = 0.16; q.face([P(-w, a, ya, h), P(w, a, ya, h), P(v, b, yb, h), P(-v, b, yb, h)], lead, { ...flat, out: [0, 0.3, 1] }); for (const t of [-1, 1]) q.face([P(t * w, a, ya, -0.1), P(t * w, a, ya, h), P(t * v, b, yb, h), P(t * v, b, yb, -0.1)], lead, { ...flat, out: [t, 0, 0] }); }); } // eight broad ribs
  r.lathe(0, 0, [[2.95, 30.1], [2.6, 30.75], [2.35, 30.95], [2.35, 31.65], [2.78, 31.9], [2.78, 32.12], [1.5, 32.6], [0.5, 32.8], [0.42, 33.1], [0, 33.2]], lead, { n: 18, ...flat });

  // ---- flat roofs behind the parapets, metal roofs over the way from the rotunda to either hall
  o.cap([[-22.5, -16.7], [-15.5, -16.7], [-15.5, -10.9], [-8.6, -10.9], [-8.6, -8.6], [8.5, 8.5], [10.8, 8.5], [10.8, 14.8], [16.5, 14.8], [16.5, 21.95], [-16.6, 21.95], [-22.5, 16.1]], GUT - 0.07, roof, { flags: F.PLAIN }); o.wall([-16.3, 21.95], [16.3, 21.95], 14, GUT, stone, solid); o.wall([16.5, 51.8], [-16.5, 51.8], 14, GUT, stone, solid); o.cap(rect(0, 56, 33, 8.4), GUT, roof, { flags: F.PLAIN });
  for (const t of [-1, 1]) o.cap(rect(t * 13.6, 36.6, 5.2, 29.4), 14.2, roof, { flags: F.PLAIN }); o.cap(rect(-54.4, 13.5, 63.6, 5), 15.2, roof, { flags: F.PLAIN });
  const hip = (x0, x1, z0, z1, a, b, c, d, y0, y1, foot = GUT - 0.1) => { const R = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]; o.prism(R, foot, y0, stone, { ...solid, top: false }); o.loft(R, y0, [[a, d], [b, d], [b, c], [a, c]], y1, roof); o.cap([[a, d], [b, d], [b, c], [a, c]], y1, roof); };
  hip(-22.4, -5.5, -9.2, 9.2, -22.4, -5.5, -3, 3, 17.2, 20.9); hip(-10.9, 10.9, 9.4, 21.9, -3.7, 3.7, 13.6, 21.9, 17.4, 21.7); hip(-11.2, 11.2, 21.8, 59.8, -3.9, 3.9, 21.8, 53.3, 18.6, 23.15, 14);
  { const x0 = -87, x1 = -22.1, A = [11, 16.5], R = [0, 22.05], B = [-18.95, 12.4]; o.wall([x0, 11.05], [x1, 11.05], 14, 16.4, stone, solid); // Commons: one long roof between raised gables
    for (const [p, q] of [[A, R], [B, R]]) { o.face([[x0, p[1], p[0]], [x1, p[1], p[0]], [x1, q[1], q[0]], [x0, q[1], q[0]]], roof, { flags: F.ROOF, out: [0, 1, p[0]] });
      for (const x of [x0, x1]) { const P = (v, d, h) => [x + d, v[1] + h, v[0]]; o.face([P(p, -0.45, 0.4), P(p, 0.45, 0.4), P(q, 0.45, 0.4), P(q, -0.45, 0.4)], stone, { ...flat, out: UP }); o.face([P(p, -0.45, -3), P(p, 0.45, -3), P(p, 0.45, 0.4), P(p, -0.45, 0.4)], stone, { ...flat, out: [0, 0, p[0]] }); for (const d of [-0.45, 0.45]) o.face([P(p, d, -3), P(q, d, -3), P(q, d, 0.4), P(p, d, 0.4)], stone, { ...flat, out: [d, 0, 0] }); } } }
  const block = (x0, x1, z0, z1, y, top = true) => { const R = rect((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0); o.prism(R, -1.5, y, rust, { ...solid, top, roof }); o.near.band(R, 4.08, 0.3, 0.12, stone); o.band(R, y - 0.7, 0.35, 0.3, stone); o.band(R, y - 0.12, 0.12, 0.07, stone); return R; };
  block(-93.1, -86.3, -9.3, 11.2, 19); { const R = block(-94.4, -86.6, -17.1, -9.2, 17.3, false); o.loft(R, 17.3, rect(-90.5, -13.1, 3.4, 0.2), 19.4, roof, { top: true }); } block(-16.9, -10.2, 60.2, 62.4, 5.2); // service blocks at the west end; a porch behind Woolsey Hall
  for (const [x, z, w, d, y0, y] of [[-67.5, -10.65, 2.9, 2.4, 15, 21.7], [-59.2, -10.65, 2.9, 2.4, 15, 21.7], [-91, 8.7, 4.4, 4.4, 18, 29.9]]) { const R = rect(x, z, w, d), h = w * 0.17; o.prism(R, y0, y, rust, { ...solid, roof }); o.band(R, y - h * 4, h * 0.6, h * 0.35, stone); o.band(R, y - h, h, h * 0.42, stone); } // the kitchens' chimneys

  // ---- the corner towards the plaza: two columns between piers before a tall arched window
  { const P = 27.61, B = 25.1, X = 3.8, q = c.near; for (const t of [-1, 1]) { c.wall([t < 0 ? -4.55 : X, P], [t < 0 ? -X : 4.5, P], -1.2, ARCH, stone, solid); c.face([[t * X, -1.2, P], [t * X, -1.2, B], [t * X, ARCH, B], [t * X, ARCH, P]], stone, { out: [-t, 0, 0] }); c.box(t * 3, 26.8, 1.5, 1.5, -1, 1.45, stone, { ...solid, top: false }); c.box(t * 3, 26.8, 1.6, 1.6, 1.45, 1.62, stone, flat); under(q, rect(t * 3, 26.8, 1.6, 1.6), 1.45); column(c, t * 3, 26.8, 1.62, ARCH, 0.52); }
    c.cap(rect(0, (P + B) / 2, X * 2, P - B), ARCH, stone, { ...flat, up: false }); c.box(0, 26.5, X * 2, 2.9, -1.2, 0.53, carved, solid); const w = c.at(0, B); arched(w, -X, X, 0, 1, 2.8, 5.9, 11.2, ARCH); w.box(0, -0.2, 2.8, 0.5, 8.05, 8.5, stone, solid); w.cap(rect(0, -0.2, 2.8, 0.5), 8.05, stone, { ...flat, up: false }); balcony(w, 4.55, 4.2, 0.8); glass(w, 0, 0.53, 0.06, 2, 3.4, door); surround(w, 0, 0.53, 2, 3.4, 0.3, 0.14, false);
    for (const x of [-1.25, 1.25]) q.box(x, P + 0.02, 2.05, 0.06, 15.78, 16.36, baluster, solid); }

  // ---- Commons: the memorial colonnade
  k.home(86, -142); const h = o.at(-54.6, 11.62), Z = 15.75 - 11.62, n = h.near, FLOOR = 1.1;
  for (const [x0, x1] of [[-31.8, -28.6], [28.6, 31.9]]) h.prism([[x0, 4.73], [x1, 4.73], [x1, -0.7], [x0, -0.7]], -1.5, 13.3, stone, { ...solid, top: false }); for (const x of [-29.25, 29.25]) { const q = h.at(x, 4.73); pilaster(q, 0, 1.15, 1.77, ARCH, 0.14); q.box(0, 0.12, 1.6, 0.24, -1, 1.77, stone, flat); }
  h.cap(rect(0, Z - 0.04, 57.2, 1.28), ARCH, stone, { ...flat, up: false }); h.wall([28.6, Z - 0.66], [-28.6, Z - 0.66], ARCH, 13.2, stone, solid); h.cap(rect(0, 1.7, 57.2, 3.6), 13.2, stone, { ...flat, up: false }); h.box(0, 1.5, 57.2, 3.56, -1, FLOOR, carved, solid);
  h.wall([-28.6, 0], [28.6, 0], 0.8, 4.95, rust, solid); h.wall([-28.6, 0], [28.6, 0], 4.95, 13.3, stone, solid); n.box(0, 0.06, 57.2, 0.12, 4.95, 5.2, stone, flat);
  for (let i = 0; i < 12; i++) { const x = (i - 5.5) * 4.5; h.box(x, Z, 1.62, 1.62, -1, 1.6, stone, { ...solid, top: false }); h.box(x, Z, 1.78, 1.78, 1.6, 1.77, stone, flat); column(h, x, Z, 1.77, ARCH, 0.58, true); pilaster(h, x, 1.1, FLOOR, 13.2); }
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 4.5, W = 2.88;
    if (i % 2) { h.box(x, Z + 0.1, W, 0.9, -1, 1.5, stone, solid); const q = n.at(x, 0, 0, 6.45); for (let j = 0; j < 12; j++) { const P = (t, d, z) => [Math.sin(t * RAD * 30) * d, Math.cos(t * RAD * 30) * d, z]; q.face([P(j, 0.24, 0.16), P(j + 1, 0.24, 0.16), P(j + 1, 0.43, 0.1), P(j, 0.43, 0.1)], carved, { ...flat, out: [0, 0, 1] }); q.face([P(j, 0.43, 0.1), P(j + 1, 0.43, 0.1), P(j + 1, 0.43, 0), P(j, 0.43, 0)], carved, { ...flat, out: P(j + 0.5, 1, 0) }); } } // a laurel wreath
    else { for (let s = 0; s < 5; s++) h.box(x, Z + 0.68 - s * 0.32, W, 0.32, -1, 0.38 + (s + 1) * 0.144, carved, { ...solid, sides: j => j ? false : null }); glass(h, x, 5.3, 0.05, 2.5, 5.4); surround(h, x, 5.3, 2.5, 5.4, 0.2, 0.1); glass(h, x, FLOOR, 0.05, 1.6, 2.75, door); surround(h, x, FLOOR, 1.6, 2.75, 0.22, 0.1, false); }
  }
  ['CAMBRAI', 'ARGONNE', 'SOMME', 'CHATEAU-THIERRY', 'YPRES', 'ST MIHIEL', 'MARNE'].forEach((word, i) => write(n, word, (i * 2 - 6) * 4.5, 13.66, 4.81, ink)); // the battles, one over every second bay

  // ---- Commons towards Grove Street: thirteen tall windows between plain piers, over a rusticated ground floor
  { const p = [[-22.3, -16.6], [-22.3, -19.65], [-86.6, -19.65], [-86.6, -17]], g = o.at(-54.6, -19.65, 180), D = -0.36, y0 = 4.6, y1 = 10.9; sweep(o, p, [[0, 11.55], [0.1, 11.62], [0.1, 11.95], [0.55, 12.05], [0.62, 12.3], [0, 12.42], [0, 12.95], [-0.7, 12.95]], stone); sweep(o.near, p, STRING, stone); sweep(o, p, PLINTH, rust, {});
    for (const [a, b] of [[0, 1], [2, 3]]) o.wall(p[a], p[b], -1.5, 11.6, rust, solid); g.wall([-32.3, 0], [32, 0], -1.5, y0, rust, solid); g.wall([-32.3, 0], [32, 0], y1, 11.6, stone, solid); g.wall([-32.3, 0], [-28.3, 0], y0, y1, rust, solid); g.wall([28.3, 0], [32, 0], y0, y1, rust, solid);
    for (let i = 0; i < 13; i++) { const x = (i - 6) * 4.5, a = x - 1.3, b = x + 1.3; glass(g, x, y0, D, 2.6, y1 - y0); if (i < 12) g.wall([b, 0], [b + 1.9, 0], y0, y1, stone, solid); for (const [v, t] of [[a, 1], [b, -1]]) g.face([[v, y0, 0], [v, y0, D], [v, y1, D], [v, y1, 0]], stone, { out: [t, 0, 0] }); g.face([[a, y0, 0], [b, y0, 0], [b, y0, D], [a, y0, D]], stone, { ...flat, out: UP }); g.face([[a, y1, 0], [b, y1, 0], [b, y1, D], [a, y1, D]], stone, { ...flat, out: DN }); small(g, x, 1.2, 0.95, 1.86); } }

  // ---- Woolsey Hall: five great arched windows on either side
  k.home(106, -87); for (const t of [-1, 1]) { const g = o.at(t * 16.4, 36.9, t * 90), q = g.near; arched(g, -13.75, 13.75, -1.5, 5, 2.6, 5.1, 11, ARCH); for (const [a, b] of [[t < 0 ? -14.25 : -14.7, -13.75], [13.75, t < 0 ? 14.7 : 14.6]]) g.wall([a, 0], [b, 0], -1.5, ARCH, rust, solid);
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 5.5, B = (y, h) => q.box(x, 0.04, 2.7, 0.1, y, y + h, baluster, solid); B(4.46, 0.56); B(15.78, 0.58); small(g, x, 0.7, 0.85, 2.1); } }
  r.light(0, -0.4, 6, 17, 15, 0.5); o.at(-54.6, 14).light(0, 0, 0, 34, 13, 0.3); // the rotunda's porch and the colonnade are lit at night
}
