// United Church on the Green, once the North Church (David Hoadley, 1813-15): red brick on brownstone, four Ionic columns, and a white
// steeple that goes from square to round under a gilded cap. Front off the measured drawings of the Historic American Buildings Survey
// (3-1, 1934), steeple off photographs, the rest from the scan.
import { chamfer, ngon, rect } from '../landmark-kit.js';
import { globe, pediment, roundel, slab, stair, urn } from './green-churches.js';

export const name = 'United Church on the Green', replaces = ['w49989124'];
const PL = { plain: true }, NT = { plain: true, top: false }, TRIM = 16, OUT = { out: [0, 0, 1] };
const tooth = (n, x, y, z, s, w = 0.24, h = 0.17, d = 0.42) => { n.box(x, z + d / 2, w, d, y - h, y, s, { ...NT, sides: j => j === 2 ? false : null }); n.cap(rect(x, z + d / 2, w, d), y - h, s, { flags: 4, up: false }); }; // a modillion under a cornice at y
const teeth = (n, a, b, y, z, s) => { const m = Math.round((b - a) / 0.66); for (let i = 0; i <= m; i++) tooth(n, a + (b - a) * i / m, y, z, s); };
const ringOf = (n, r, R, y, z, s, N = 20) => { const a = ngon(0, 0, r, N), b = ngon(0, 0, R, N); for (let i = 0; i < N; i++) { const j = (i + 1) % N; n.face([a[i], a[j], b[j], b[i]].map(([p, q]) => [p, y + q, z]), s, OUT); } };

export function build(k) {
  const none = { type: 'none' }, white = { wall: '#ece9e1', trim: '#f0ede5', roof: '#e3dfd5', roofMat: 'flat', mat: 'plain', win: none, base: null, cornice: null, glass: '#4a5361', doorCol: '#e0dace' }, win = type => ({ win: { type, w: 1.5, h: 2.9, sp: 4, sill: 1 } });
  const W = k.style('georgian', white), sash = k.style('georgian', { ...white, ...win('sash') }), louvre = k.style('georgian', { ...white, ...win('louvre'), doorCol: '#34393c' }), door = k.style('georgian', { ...white, ...win('door') });
  const shade = k.style('georgian', { ...white, wall: '#e2ded4', trim: '#d5cfc3' }), gold = k.style('georgian', { ...white, wall: '#c9b166', trim: '#c9b166', roof: '#c9b166' }), pane = k.style('georgian', { ...white, ...win('punched') }), iron = k.style('georgian', { ...white, wall: '#3a3b3d', trim: '#3a3b3d' });
  const brick = k.style('georgian', { wall: '#9d5a47', win: none, base: null, cornice: null, roof: '#666a75', roofMat: 'slate' }), brown = k.style('brownstone', { wall: '#75584f', trim: '#7d6056', roof: '#7a5d53', win: none, base: null, cornice: null }), red = k.style('georgian', { ...white, wall: '#8a4a3b', trim: '#8a4a3b' });
  k.home(114, 205);
  const f = k.at(114.34, 205.59, 60.04, -3.9), n = f.near, F = 1.15, E = 12.2, C = 12.65, H = 10.5, Z0 = -14.6, Z1 = 12.6, ZP = 15.3, P = 6.54, mid = (Z0 + Z1) / 2, L = Z1 - Z0; // +z looks across Temple Street; F floor, E and C foot and top of the main cornice, P the half width of the middle part
  const up = (g, x, z, o) => g.open(x, F + 6, z, 1.25, 2.8, sash, { rise: 0.625, m: 0.14, proud: 0.12, ...o }), low = (g, x, z) => g.open(x, F + 1.35, z, 1.25, 2.2, sash, { rise: 0.16, m: 0.14, proud: 0.12 });
  const arcade = (g, a, b, z, m) => { g.near.arches([a, z], [b, z], F, E, brick, { n: m, w: 2.54, spring: 8.16, depth: 0.16, back: false }); for (let i = 0; i < m; i++) { const x = a + (b - a) * (i + 0.5) / m; g.near.box(x, z + 0.02, 0.26, 0.2, F + 9.36, F + 9.86, brown, PL); ring(g.near, x, F + 8.16, z + 0.05, 1.29, 1.58); } }; // blind arches with keystones
  const ring = (g, x, y, z, r, R, N = 9) => { for (let i = 0; i < N; i++) { const p = (i, q) => [x - Math.cos(i / N * Math.PI) * q, y + Math.sin(i / N * Math.PI) * q, z]; g.face([p(i, r), p(i + 1, r), p(i + 1, R), p(i, R)], red, OUT); } }; // a ring of rubbed brick over an arch

  // ---- the body: six bays a side, white doors at either end
  f.box(0, mid, 2 * H + 0.24, L + 0.24, -1.5, F, brown, PL);
  for (const e of [-1, 1]) {
    const g = f.at(0, 0, e * 90), m = g.near, [a, b] = [-e * Z0, -e * Z1].sort((p, q) => p - q); g.wall([a, H - 0.16], [b, H - 0.16], F, E, brick, PL); arcade(g, a, b, H, 6);
    for (let i = 0; i < 6; i++) { const x = -e * (10.333 - i * 4.533); up(g, x, H - 0.16); if (i % 5) { low(g, x, H - 0.16); m.open(x, 0.35, H + 0.12, 0.8, 0.5, sash, { m: 0.08 }); } else { g.box(x, H, 1.6, 0.34, -1.5, F + 3.7, W, PL); g.open(x, 0.1, H + 0.17, 1.25, 2.5, door, { m: 0.1 }); g.open(x, 2.85, H + 0.17, 1.25, 1.75, sash, { rise: 0.16, m: 0.1 }); } }
    for (let i = 0; i < 7; i++) m.box(-e * (Z1 - (i === 0 ? 0.48 : i === 6 ? L - 0.48 : i * 4.533)), H + 0.02, i % 6 ? 2.03 : 1.04, 0.16, F + 7.97, F + 8.16, brown, PL); teeth(m, a - 0.5, b + 0.5, E, H, W);
  }
  for (const [t, z] of [[0, Z1], [180, -Z0]]) { // the ends: a middle part stands forward under a pediment
    const g = f.at(0, 0, t), m = g.near, d = t ? 1.8 : ZP - Z1, y = z + d; g.wall([-H, z - 0.16], [H, z - 0.16], F, E, brick, PL); g.box(0, z + d / 2 + 0.06, 2 * P + 0.2, d, -1.5, F, brown, PL);
    for (const e of [-1, 1]) { const s = (p, q) => [Math.min(e * p, e * q), Math.max(e * p, e * q)], [a, b] = s(P, 9.93), [c, h] = s(9.93, H); arcade(g, a, b, z, 1); m.wall([c, z], [h, z], F, E, brick, PL); up(g, e * 8.235, z - 0.16); low(g, e * 8.235, z - 0.16); m.box(e * 10, z + 0.02, 1.04, 0.16, F + 7.97, F + 8.16, brown, PL); teeth(m, ...s(7.4, H + 0.5), E, z, W); }
    for (const [p, q] of [[[-P, z - 0.1], [-P, y]], [[P, y], [P, z - 0.1]]]) g.wall(p, q, F, E, brick, PL);
    pediment(g, 0, z, C, 11.3, 6, 0.5, 0.8, W, brick); for (let i = 1; i < 16; i++) for (const e of [-1, 1]) { const x = e * (0.35 + i * 0.68), v = C + 6 - Math.abs(x) * 0.531 - 0.62; if (Math.abs(x) > 3.2) tooth(m, x, v, z, W, 0.24, 0.16, 0.5); }
  }
  const body = rect(0, mid, 2 * H, L); f.band(body, E, C - E, 0.8, W, { slope: 0.1 }); n.band(body, E - 0.28, 0.12, 0.12, W);
  for (const e of [-1, 1]) f.face([[0, C + 6.05, Z0 - 0.85], [0, C + 6.05, Z1 + 0.85], [e * 11.3, C - 0.01, Z1 + 0.85], [e * 11.3, C - 0.01, Z0 - 0.85]], brick, { flags: 1, out: [0, 1, 0] });

  // ---- the front: three doors, arched windows over them, four Ionic columns
  f.wall([-P, ZP - 0.18], [P, ZP - 0.18], F, E, brick, PL); n.arches([-2.64, ZP], [2.64, ZP], F, E, brick, { w: 3.66, spring: 7.79, depth: 0.18, back: false }); for (const e of [-1, 1]) n.wall([e < 0 ? -P : 2.64, ZP], [e < 0 ? -2.64 : P, ZP], F, E, brick, PL); ring(n, 0, F + 7.79, ZP + 0.05, 1.86, 2.18, 12);
  for (const x of [-4.25, 0, 4.25]) {
    const z = ZP - (x ? 0 : 0.18); f.open(x, F + 5.58, z, 1.3, 2.84, sash, { rise: 0.65, m: 0.27, proud: 0.14 }); n.box(x, z + 0.1, 2.05, 0.24, F + 5.2, F + 5.34, brown, PL); if (x) { ring(n, x, F + 7.79, ZP + 0.05, 0.96, 1.14); ring(n, x, F + 2.69, ZP + 0.05, 0.95, 1.13); n.box(x, ZP + 0.05, 0.26, 0.2, F + 8.7, F + 9.15, brown, PL); }
    f.open(x, F + 0.02, ZP, 1.5, 2.55, door, { m: 0.15, proud: 0.13 }); f.open(x, F + 2.72, ZP, 1.5, 0.8, sash, { rise: 0.75, m: 0.15, proud: 0.13 }); // two leaves under a fanlight
    n.box(x, ZP + 0.3, 0.3, 0.3, F + 4.55, F + 5, iron, PL); n.box(x, ZP + 0.15, 0.06, 0.3, F + 4.95, F + 5.02, iron, PL);
  }
  f.wall([-1.82, ZP - 0.02], [1.82, ZP - 0.02], F, F + 3.8, W, PL); slab(f, 0, ZP + 0.24, 3.7, 0.55, F + 3.78, F + 4.14, W); slab(n, 0, ZP + 0.3, 3.95, 0.75, F + 4.14, F + 4.38, W); for (const x of [-1.6, -1.14, 1.14, 1.6]) n.column(x, ZP + 0.33, F, F + 3.78, 0.15, W, { n: 8 });
  stair(f, 10.7, ZP, 16.55, F, 7, brown); f.box(0, 15.9, 2 * P + 0.2, 1.2, -1.5, F, brown, PL); for (const x of [-5.87, -2.64, 2.64, 5.87]) f.column(x, 15.85, F, F + 10.12, 0.455, W, { n: 16 });
  slab(f, 0, 15.79, 12.68, 0.98, F + 10.12, E, W); n.band(rect(0, 15.79, 12.68, 0.98), F + 10.5, 0.1, 0.06, W);
  const R = -Z0 + 1.8, por = (g, y, q) => { const r = [[-6.4, y], [-6.4, q], [6.4, q], [6.4, y]]; g.band(r, E, C - E, 0.65, W, { slope: 0.08 }); teeth(g.near, -6.7, 6.7, E, q, W); pediment(g, 0, q - 0.08, C, 7.05, 3.62, 0.5, 0.72, W, g === f ? shade : brick); for (let i = 1; i < 10; i++) for (const e of [-1, 1]) tooth(g.near, e * (i * 0.68 - 0.3), C + 3.62 - (i * 0.68 - 0.3) * 0.514 - 0.62, q - 0.08, W, 0.24, 0.16, 0.45);
    for (const e of [-1, 1]) g.face([[0, C + 3.67, q + 0.68], [e * 7.05, C - 0.01, q + 0.68], [e * 7.05, C - 0.01, y], [0, C + 3.67, y]], brick, { flags: 1, out: [0, 1, 0] }); };
  por(f, Z1 - 0.1, 16.28);
  const b = f.at(0, 0, 180); b.wall([-P, R], [P, R], F, E, brick, PL); por(b, -Z0 - 0.1, R); for (const x of [-4.25, 0, 4.25]) { up(b, x, R); low(b, x, R); } // the back

  // ---- the steeple: brick with round windows, a square belfry, a stage that turns it round, a lantern, a gilded cap
  const T = 12.1, S = w => rect(0, T, w, w), sq = (w, y0, y1, s = W) => slab(f, 0, T, w, w, y0, y1, s), O = (r, turn = 0) => ngon(0, T, r / Math.cos(Math.PI / 8), 8, turn);
  f.box(0, T, 6.5, 6.5, 12, 16.8, brick, NT); f.box(0, T, 6.22, 6.22, 16.8, 21.2, brick, NT); f.band(S(6.5), 16.75, 0.24, 0.07, brown, { slope: 0.05 }); sq(6.4, 21.15, 21.5); sq(7.35, 21.68, 21.98); n.band(S(7.35), 21.86, 0.12, 0.07, W);
  sq(5.9, 21.98, 22.4); sq(5.3, 22.4, 22.8); f.prism(S(4.7), 22.8, 26.9, W, NT); sq(5.2, 26.9, 27.22); sq(5.95, 27.22, 27.6); n.band(S(5.2), 27.08, 0.14, 0.2, W);
  for (const a of [0, 90, 180, 270]) {
    const s = f.at(0, T, a), m = s.near; teeth(m, -3.3, 3.3, 21.68, 3.2, W); roundel(s, 0, 19.3, 3.11, 0.88, pane, 0.17); globe(m, 19.3, 3.29, W); ringOf(m, 1.12, 1.46, 19.3, 3.16, red, 24); for (const [x, y] of [[0, 1.3], [0, -1.3], [1.3, 0], [-1.3, 0]]) for (const i of [-1, 0, 1]) m.box(x + (x ? 0 : i * 0.13), 3.16, x ? 0.5 : 0.1, 0.16, 19.3 + y - (x ? 0.05 - i * 0.13 : 0.25), 19.3 + y + (x ? 0.05 + i * 0.13 : 0.25), brown, PL);
    s.open(0, 22.85, 2.35, 1.46, 3.05, louvre, { rise: 0.73, m: 0.3, proud: 0.12 }); m.box(0, 2.5, 0.22, 0.3, 25.85, 26.35, W, PL); for (const e of [-1, 1]) { s.lathe(e * 1.3, 2.45, [[0.22, 22.8], [0.19, 26.9]], W, { n: 8, flags: TRIM }); m.box(e * 1.3, 2.47, 0.56, 0.5, 22.8, 23, W, PL); m.box(e * 1.3, 2.47, 0.56, 0.5, 26.62, 26.9, W, PL); m.box(e * 0.9, 2.42, 0.34, 0.24, 24.98, 25.14, W, PL); }
    s.box(2.2, 2.2, 0.66, 0.66, 22.8, 26.9, W, NT); m.box(2.2, 2.2, 0.8, 0.8, 26.62, 26.9, W, PL); urn(m, 2.4, 2.4, 27.6, 1.2, W);
    // the round stage: a blank dial under an arched cornice on each side, a round window at each corner
    const A = Array.from({ length: 11 }, (_, i) => { const t = (i / 10 - 0.5) * 2.5; return [Math.sin(t) * 1.42, 28.9 + Math.cos(t) * 1.42]; }), q = 2.06; s.face([[-1.35, 27.6, q], [1.35, 27.6, q], ...A.slice().reverse().map(p => [...p, q])], W, OUT);
    for (let i = 0; i < 10; i++) { const [c, d] = [A[i], A[i + 1]], G = ([x, y], t) => [x * t, 28.9 + (y - 28.9) * t]; m.face([[...G(c, 1), q + 0.22], [...G(d, 1), q + 0.22], [...G(d, 1.16), q + 0.22], [...G(c, 1.16), q + 0.22]], W, OUT); m.face([[...G(c, 1), q], [...G(d, 1), q], [...G(d, 1), q + 0.22], [...G(c, 1), q + 0.22]], W, { out: [0, -1, 0] }); s.face([[...G(c, 1.16), q + 0.22], [...G(d, 1.16), q + 0.22], [...G(d, 1.16), 1], [...G(c, 1.16), 1]], W, { flags: TRIM, out: [c[0] + d[0], 1, 0] }); }
    ringOf(m, 0.86, 1, 28.78, q + 0.07, W); m.face(ngon(0, 0, 0.86, 20).map(([x, y]) => [x, 28.78 + y, q + 0.05]), shade, OUT); roundel(f.at(0, T, a + 45), 0, 28.6, 2.22, 0.42, sash, 0.14);
  }
  f.prism(chamfer(0, T, 4.1, 4.1, 1.15), 27.6, 29.7, W, PL); f.loft(ngon(0, T, 2.25, 16), 29.5, ngon(0, T, 1.95, 16), 30.35, W, { flags: TRIM, top: true });
  f.cyl(0, T, 1.98, 30.35, 31.1, W, { n: 16 }); n.lathe(0, T, [[2, 30.95], [2.08, 31], [2.08, 31.12], [1.9, 31.12]], W, { n: 16, flags: TRIM }); f.prism(O(1.5), 31.1, 34.1, W, NT);
  for (let i = 0; i < 8; i++) { const v = f.at(0, T, i * 45), c = f.at(0, T, i * 45 + 22.5), m = c.near; v.open(0, 31.55, 1.5, 0.72, 1.85, sash, { rise: 0.36, m: 0.12, proud: 0.08 }); c.lathe(0, 1.82, [[0.17, 31.1], [0.145, 34]], W, { n: 7, flags: TRIM }); m.box(0, 1.82, 0.42, 0.42, 33.8, 34, W, PL); m.box(0, 1.95, 0.4, 0.2, 30.4, 31, W, PL); m.ball(0, 2.02, 34.98, 0.15, W, { n: 6, m: 4, flags: TRIM }); m.box(0, 1.28, 0.16, 0.34, 34.8, 35.8, W, PL); for (const t of [-0.3, 0, 0.3]) v.near.box(t, 1.99, 0.09, 0.08, 30.45, 30.92, shade, PL); }
  f.lathe(0, T, [[1.4, 34], [2.02, 34], [2.02, 34.35], [2.28, 34.5], [2.28, 34.72], [2.1, 34.82], [1.38, 34.9], [1.38, 35.3], [1.26, 35.42], [1.16, 36.2], [1.05, 36.6], [1.08, 36.65], [1.08, 36.85], [0.9, 36.88]], W, { n: 20, flags: TRIM });
  f.dome(0, T, 0.96, 36.86, 1.05, gold, { n: 14, m: 4 }); f.lathe(0, T, [[0.3, 37.8], [0.14, 38.1], [0.12, 38.7], [0.26, 38.85], [0.1, 39.05], [0.07, 41.9]], W, { n: 6, flags: TRIM }); f.ball(0, T, 39.7, 0.17, gold, { n: 7, m: 4 }); // and an arrow for a vane
  for (const [x, w, h] of [[0.1, 1.7, 0.05], [-0.7, 0.35, 0.14], [0.85, 0.4, 0.16]]) f.at(0, T, 25).box(x, 0, w, 0.04, 41.3 - h, 41.3 + h, gold, PL); f.light(0, 0, 14, 11, 40, 0.5);
}
