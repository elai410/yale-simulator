// New Haven City Hall (Henry Austin, 1861): High Victorian Gothic in brown and tan sandstone, a clock tower with a striped slate roof at its
// left; the long wing north of it is of 1994. Austin's front and the tower's roof are off the Historic American Buildings Survey (CONN-281) and
// a photograph of 1901; the wing off the scan and photographs. The tower is missing in the scan's model, so all of it is drawn here.
import { ngon, rect } from '../landmark-kit.js';
import { arc, hood, slab } from './trinity-green.js';

export const name = 'New Haven City Hall', replaces = ['w39267857'];
const PL = { plain: true }, NT = { plain: true, top: false }, OUT = { out: [0, 0, 1] };
const TAN = [[1.1, 1.5], [2.4, 2.8], [3.7, 4.1], [5, 5.4], [6.3, 6.7], [7.6, 8], [8.9, 9.3], [10, 10.9], ...Array.from({ length: 13 }, (_, i) => [11.7 + i * 0.9, 12 + i * 0.9]), [23.4, 25.2]]; // the courses of tan stone, everywhere at the same heights

export function build(k) {
  const none = { type: 'none' }, stone = { win: none, base: null, cornice: null, roof: '#8a6f62', roofMat: 'flat', trim: '#7a6157', glass: '#434c54', wall: '#957e73' }, S = (o, type, w = 1.6, h = 3) => k.style('brownstone', { ...stone, ...o, ...(type ? { win: { type, w, h } } : {}) }), flat = c => S({ mat: 'plain', wall: c, trim: c, roof: c });
  const brown = S({}), tan = S({ wall: '#c0aa88', trim: '#c5af8d', roof: '#baa483' }), glass = S({}, 'tracery'), pane = S({ trim: '#a98d6a' }, 'punched'), sheet = S({ trim: '#6a544c', glass: '#5a6a74' }, 'curtain_wall'), wood = flat('#574548'), slats = S({ mat: 'plain', wall: '#574548', trim: '#64504f', doorCol: '#3b3337' }, 'louvre'), dial = S({ mat: 'plain', wall: '#cfd8d8', trim: '#4b3c40', doorCol: '#36383f' }, 'clock');
  const door = S({ trim: '#6b4a3e', doorCol: '#7d4a3c' }, 'door'), light = S({ mat: 'plain', wall: '#574548', trim: '#64504f', glass: '#a9b7bb' }, 'punched'), grey = S({ roof: '#87949a', roofMat: 'slate' }), red = S({ roof: '#855f60', roofMat: 'slate' }), lead = flat('#b9bfc0'), granite = k.style('limestone', { win: none, base: null, cornice: null, wall: '#b5b0a6', trim: '#bdb8ae', roof: '#b9b4aa' });
  const back = S({ win: { type: 'punched', w: 1.5, h: 2, sp: 3.4, sill: 0.9 }, floorH: 3.7 }), yard = { foot: 0.3 }; // the offices behind, their windows clear of the yards
  k.home(273, 350);
  const f = k.at(273.41, 350.03, -119.03, -3.5); // +z looks over the Green, +x is south
  const banded = (g, a, b, y0, y1) => { let y = y0; for (const [p, q] of TAN) if (q > y0 && p < y1) { const lo = Math.max(p, y0), hi = Math.min(q, y1); if (lo > y + 1e-3) g.wall(a, b, y, lo, brown, PL); g.wall(a, b, lo, hi, tan, PL); y = hi; } if (y < y1 - 1e-3) g.wall(a, b, y, y1, brown, PL); };
  const mansard = (f, P, Q, y0, y1, n, first = 0) => { const at = (i, t) => [P[i][0] + (Q[i][0] - P[i][0]) * t, y0 + (y1 - y0) * t, P[i][1] + (Q[i][1] - P[i][1]) * t]; for (let j = 0; j < n; j++) for (let i = 0; i + 1 < P.length; i++) f.face([at(i, j / n), at(i + 1, j / n), at(i + 1, (j + 1) / n), at(i, (j + 1) / n)], (j + first) % 2 ? red : grey, { flags: 1, out: [P[i][1] - P[i + 1][1], 0.2, P[i + 1][0] - P[i][0]] }); }; // a steep roof in stripes of slate over the line P, leaning back to Q
  const corbels = (n, a, b, y, z, s, st = 0.62, h = 0.36) => { const m = Math.round((b - a) / st); for (let i = 0; i <= m; i++) slab(n, a + (b - a) * i / m, z + 0.12, 0.26, 0.36, y - h, y, s); };
  const label = (n, x, y, z, w) => { n.box(x, z + 0.07, w, 0.14, y, y + 0.18, brown, PL); for (const e of [-1, 1]) n.box(x + e * (w / 2 - 0.09), z + 0.07, 0.18, 0.14, y - 0.5, y, brown, PL); }; // a drip-stone over a square head
  const eye = (n, x, y, z, r, s, t) => { n.face(ngon(0, 0, r, 10).map(([a, b]) => [x + a, y + b, z + 0.05]), s, OUT); n.face(ngon(0, 0, r * 0.55, 6).map(([a, b]) => [x + a, y + b, z + 0.1]), t, OUT); };

  // ---- the clock tower
  {
    const cx = 14.87, B = 4.57, A = 4.32, t = f.at(cx, 31.18), sides = [[0, A, B], [90, B, A], [180, A, B], [-90, B, A]];
    for (const [turn, w, d] of sides) {
      const g = t.at(0, 0, turn), n = g.near; banded(g, [-w, d], [w, d], turn === 180 ? 17 : -1.5, 25.2);
      for (const x of [-2.45, -1.1, 1.1, 2.45]) g.open(x, 23.95, d, 0.82, 0.92, pane, { m: 0.16, proud: 0.1 });
      if (turn === 0 || turn === -90) { // to the Green and to the north: tall double windows, lancets, two square ones
        for (const x of [-1.78, 1.78]) { g.open(x, 11.2, d, 2, 10.5, glass, { rise: 1.95, m: 0.2, proud: 0.1 }); g.box(x, d + 0.08, 2, 0.16, 15.2, 17.1, brown, PL); for (let i = 0; i < 6; i++) n.box(x + (i - 2.5) * 0.36, d + 0.18, 0.08, 0.1, 15.35, 16.95, brown, NT); hood(n, x, 19.75, d, 1.38, 2.75, 0.34, 0.2, brown); g.open(x * 0.93, 1.15, d, 1.5, 2.4, glass, { rise: 0.3, m: 0.2, proud: 0.1 }); label(n, x * 0.93, 3.8, d, 2.2); }
        for (const x of [-1.78, 0, 1.78]) { g.open(x, 5.4, d, 1, 3.5, glass, { rise: 0.95, m: 0.16, proud: 0.1 }); hood(n, x, 7.95, d, 0.68, 1.2, 0.17, 0.14, brown); } n.box(0, d + 0.1, 2 * w + 0.1, 0.2, 10.9, 11.08, brown, PL); n.box(0, d + 0.06, 2 * w + 0.1, 0.12, -1.5, 0.5, brown, PL);
      }
      corbels(n, -w - 0.1, w + 0.1, 25.68, d, brown, 0.72, 0.5);
    }
    const ring = (u, v) => rect(cx, 31.18, 2 * u, 2 * v), core = rect(cx, 31.18, 2 * A, 2 * B); f.band(core, 25.68, 0.24, 0.42, brown); f.band(core, 25.92, 0.42, 0.62, wood, { slope: 0.08 }); f.prism(core, 25.2, 25.7, brown, NT);
    // the roof: bell-cast and steep, striped, with leaden hips
    const H = [[26.4, 4.95], [26.8, 4.62], [27.3, 4.33], [27.9, 4.12], [28.6, 3.88], [29.7, 3.6], [31.2, 3.23], [32.9, 2.8], [34.6, 2.36], [35.2, 2.2]], half = y => { let i = 0; while (i < H.length - 2 && y > H[i + 1][0]) i++; const [a, b] = [H[i], H[i + 1]]; return b[1] + (a[1] - b[1]) * (b[0] - y) / (b[0] - a[0]); }, less = y => 0.25 * (35.2 - y) / 8.8;
    for (let i = 0, y = 26.4; i < 14; i++) { const z = y + (i % 2 ? 0.72 : 0.537), a = half(y), b = half(z), u = half(y) - less(y), v = half(z) - less(z); f.loft(ring(u, a), y, ring(v, b), z, i % 2 ? grey : red); for (const e of [-1, 1]) for (const o of [-1, 1]) t.near.face([[e * u - e * 0.09, y, o * (a + 0.07)], [e * (u + 0.07), y, o * a - o * 0.09], [e * (v + 0.07), z, o * b - o * 0.09], [e * v - e * 0.09, z, o * (b + 0.07)]], lead, { flags: 16, out: [e, 0.3, o] }); y = z; }
    for (const [turn, , d] of sides) { // on each side a louvred dormer, and over it the clock under a round hood
      const g = t.at(0, 0, turn), n = g.near, z = d - 0.12, C = [0, 34.4, 2.5]; g.box(0, z - 1.1, 3.3, 2.2, 27.3, 31.2, wood, NT); g.face([[-1.65, 31.2, z], [1.65, 31.2, z], [0.6, 32.7, z], [-0.6, 32.7, z]], wood, OUT); g.open(0, 27.8, z, 1.64, 4.05, slats, { rise: 1.15, m: 0.16, proud: 0.08 }); hood(n, 0, 30.7, z, 1.02, 1.5, 0.2, 0.16, wood); n.box(0, z + 0.07, 0.16, 0.12, 27.9, 30.9, wood, NT); for (const e of [-1, 1]) n.face([[e * 0.07, 30.8, z + 0.12], [e * 0.14, 30.8, z + 0.12], [e * 0.72, 31.4, z + 0.12], [e * 0.62, 31.5, z + 0.12]], wood, OUT); n.box(0, z + 0.1, 3.5, 0.3, 27.35, 27.6, wood, PL);
      for (const e of [-1, 1]) { const a = [e * 1.98, 31, z + 0.3], b = [e * 0.62, 32.85, z + 0.3]; g.face([a, b, C, [e * 1.98, 31, 2.9]], grey, { flags: 1, out: [e, 1, 0] }); n.face([a, b, [b[0], b[1] - 0.28, b[2]], [a[0], a[1] - 0.28, a[2]]], wood, OUT); n.face([[...a.slice(0, 2), z], a, b, [...b.slice(0, 2), z]].map(p => [p[0], p[1] - 0.28, p[2]]), wood, { out: [0, -1, 0] }); n.box(e * 1.5, z + 0.06, 0.4, 0.3, 30.4, 31.1, wood, PL); }
      g.face([[-0.62, 32.85, z + 0.3], [0.62, 32.85, z + 0.3], C], red, { flags: 1, out: [0, 1, 0.4] }); n.face([[-0.62, 32.57, z + 0.3], [0.62, 32.57, z + 0.3], [0.62, 32.85, z + 0.3], [-0.62, 32.85, z + 0.3]], wood, OUT);
      const q = 2.44, W = Array.from({ length: 9 }, (_, i) => [Math.cos(i * Math.PI / 8) * 1.62, 36.3 + Math.sin(i * Math.PI / 8) * 1.7]); g.face([[-1.62, 34.8, q], [1.62, 34.8, q], ...W.map(p => [...p, q])], wood, OUT); for (const e of [-1, 1]) g.face([[e * 1.62, 34.8, q], [e * 1.62, 34.8, 2], [e * 1.62, 36.3, 2], [e * 1.62, 36.3, q]], wood, { out: [e, 0, 0] });
      const T = W.map(([x, y]) => [x * 1.14, 36.3 + (y - 36.3) * 1.12]); for (let i = 0; i < 8; i++) { g.face([[...T[i], q + 0.34], [...T[i + 1], q + 0.34], [...T[i + 1], 1.1], [...T[i], 1.1]], i % 3 ? grey : red, { flags: 1, out: [T[i][0] + T[i + 1][0], 1, 0] }); g.face([[...W[i], q + 0.34], [...W[i + 1], q + 0.34], [...T[i + 1], q + 0.34], [...T[i], q + 0.34]], wood, OUT); n.face([[...W[i], q], [...W[i + 1], q], [...W[i + 1], q + 0.34], [...W[i], q + 0.34]], wood, { out: [-W[i][0] - W[i + 1][0], -1, 0] }); }
      const c = (r, z) => ngon(0, 0, r, 20).map(([x, y]) => [x, 35.95 + y, z]); g.face(c(1.36, q + 0.12), wood, OUT); g.face(c(1.12, q + 0.18), dial, OUT); g.open(0, 34.85, q + 0.12, 2.2, 2.2, dial, { m: 0, proud: 0.12 });
    }
    f.prism(ring(2.2, 2.2), 34.9, 36.7, wood, NT); f.band(ring(2.2, 2.2), 36.48, 0.2, 0.26, wood); f.loft(ring(2.46, 2.46), 36.68, ring(1.98, 1.98), 37.4, red); f.loft(ring(1.98, 1.98), 37.4, ring(1.52, 1.52), 38.1, grey);
    const sq = (r, y0, y1, s) => slab(f, cx, 31.18, 2 * r, 2 * r, y0, y1, s); sq(1.66, 38.1, 38.38, wood); f.loft(ring(1.7, 1.7), 38.38, ring(1.3, 1.3), 38.76, red); sq(1.3, 38.7, 39.25, wood); f.prism(ring(1.2, 1.2), 39.25, 40.85, wood, NT); sq(1.36, 40.75, 40.98, wood); sq(1.58, 40.98, 41.2, wood);
    for (const [turn] of sides) { const g = t.at(0, 0, turn); for (const [x, h] of [[-0.68, 1.15], [0, 1.35], [0.68, 1.15]]) g.open(x, 39.35, 1.2, 0.44, h, light, { rise: 0.36, m: 0.1, proud: 0.08 }); }
    const Q = [[41.2, 1.64], [41.6, 1.33], [42.3, 1.05], [42.9, 0.92], [43.7, 0.76], [44.3, 0.64], [45.1, 0.48]]; for (let i = 0; i + 1 < Q.length; i++) f.loft(ring(Q[i][1], Q[i][1]), Q[i][0], ring(Q[i + 1][1], Q[i + 1][1]), Q[i + 1][0], i % 2 ? grey : red);
    sq(0.56, 45.05, 45.25, wood); for (const e of [-1, 1]) { t.near.box(e * 0.42, 0.42, 0.06, 0.06, 45.25, 46.1, wood, PL); t.near.box(e * 0.42, -0.42, 0.06, 0.06, 45.25, 46.1, wood, PL); t.near.box(0, e * 0.42, 0.9, 0.05, 46.02, 46.1, wood, PL); t.near.box(e * 0.42, 0, 0.05, 0.9, 46.02, 46.1, wood, PL); }
    t.light(0, 0, 0, 9, 40, 0.35);
  }

  // ---- Austin's middle: three portals, a gallery of tan arches, three great windows, a gable
  {
    const g = f.at(24.79, 34.35), n = g.near, w = 5.62; g.arches([-w, 0], [w, 0], -1.5, 5.4, brown, { n: 3, w: 2, spring: 4.6, rise: 1.75, depth: 1, back: false }); g.wall([-w, -1], [w, -1], -1.5, 5.4, brown, PL); g.wall([-w, 0], [w, 0], 5.4, 10.4, tan, PL); banded(g, [-w, 0], [w, 0], 10.4, 18.2);
    for (const x of [-3.747, 0, 3.747]) {
      g.open(x, 0.72, -1, 1.7, 2.4, door, { m: 0.15, proud: 0.1 }); g.open(x, 3.44, -1, 1.7, 1.45, glass, { rise: 1.4, m: 0.15, proud: 0.1 }); hood(n, x, 3.1, 0, 1.12, 1.95, 0.3, 0.16, brown); for (const e of [-1, 1]) n.box(x + e * 1.27, 0.05, 0.3, 0.12, 2.9, 3.1, brown, PL);
      g.open(x * 0.95, 11.2, 0, 1.95, 4, glass, { rise: 1.75, m: 0.2, proud: 0.1 }); hood(n, x * 0.95, 13.4, 0, 1.3, 2.35, 0.26, 0.16, brown); if (x < 1) eye(n, x + 1.87, 15.95, 0, 0.34, tan, wood);
    }
    for (let i = 0; i < 4; i++) for (const y of [1.1, 2.4]) n.box((i - 1.5) * 3.747, 0.03, i % 3 ? 1.74 : 0.86, 0.06, y, y + 0.4, tan, NT);
    for (let i = 0; i < 8; i++) { const x = (i - 3.5) * 1.38; if (i % 7) g.open(x, 5.75, 0, 0.86, 2.6, glass, { rise: 0.95, m: 0.1, proud: 0.1 }); hood(n, x, 7.35, 0, 0.52, 1.12, 0.13, 0.17, tan); n.lathe(x - 0.69, 0.1, [[0.14, 5.55], [0.08, 5.75], [0.08, 7.05], [0.16, 7.3]], tan, { n: 6 }); if (i) eye(n, x - 0.69, 9.2, 0, 0.4, brown, tan); } n.box(0, 0.12, 2 * w, 0.24, 5.4, 5.56, tan, PL);
    for (const [y, s] of [[10.75, tan], [17.3, brown]]) { corbels(n, -w + 0.2, w - 0.2, y - 0.2, 0, s, 0.56, 0.3); slab(g, 0, 0.18, 2 * w, 0.36, y - 0.22, y + 0.1, s); } g.wall([w, -0.36], [-w, -0.36], 17.2, 18.2, brown, PL); g.face([[-w, 18.2, 0], [w, 18.2, 0], [w, 18.2, -0.36], [-w, 18.2, -0.36]], tan, { out: [0, 1, 0] }); for (const x of [-4.6, -3.5, -2.4, 2.4, 3.5, 4.6]) eye(n, x, 17.78, 0, 0.2, tan, wood);
    mansard(g, [[-w, -0.4], [w, -0.4]], [[-w, -2.6], [w, -2.6]], 17.6, 23, 5, 1); f.box(24.79, 29.2, 2 * w, 5.2, 17, 23.02, brown, PL); gable(g, n, 0, 1.55, 17.3, 19.4, 22.7, 0.14, -2.7, 1.5, 2.7);
    for (let i = 0; i < 8; i++) f.box(24.79, 33.35 + (2.6 + i * 0.32) / 2, 2 * w - 0.4 + (i > 3 ? 0.9 : 0), 2.6 + i * 0.32, -1.6, 0.72 - i * 0.16, granite, { ...PL, sides: j => j === 2 ? false : null });
  }
  // a stone gable with a window, its roof running back to zb: half its width, foot, shoulder and top
  function gable(g, n, x, a, y0, y1, y2, z, zb, w, h) {
    g.face([[x - a, y0, z], [x + a, y0, z], [x + a, y1, z], [x, y2, z], [x - a, y1, z]], brown, OUT); g.open(x, y0 + 0.35, z, w, h, glass, { rise: w * 0.8, m: 0.16, proud: 0.08 }); hood(n, x, y0 + 0.35 + h - w * 0.8, z, w * 0.62, w * 0.98, 0.16, 0.12, tan);
    for (const e of [-1, 1]) { const p = [x + e * (a + 0.36), y1 - 0.5], q = [x, y2 + 0.12], v = 0.34; g.wall(...(e < 0 ? [[x - a, zb], [x - a, z]] : [[x + a, z], [x + a, zb]]), y0, y1, brown, PL); g.face([[...p, z + 0.18], [...q, z + 0.18], [q[0], q[1] - v * 1.5, z + 0.18], [p[0], p[1] - v, z + 0.18]], tan, OUT); g.face([[...p, z + 0.18], [...q, z + 0.18], [...q, z - 0.3], [...p, z - 0.3]], tan, { out: [e, 1, 0] }); n.face([[p[0], p[1] - v, z + 0.18], [q[0], q[1] - v * 1.5, z + 0.18], [q[0], q[1] - v * 1.5, z], [p[0], p[1] - v, z]], tan, { out: [-e, -1, 0] }); g.face([[p[0], p[1] - 0.12, z - 0.3], [x, y2, z - 0.3], [x, y2, zb], [p[0], p[1] - 0.12, zb]], grey, { flags: 1, out: [e, 1, 0] }); }
  }

  // ---- the pavilion at the corner: three lancets between corner strips, turrets with battlements
  {
    const x0 = 30.41, x1 = 38.65, z0 = 26.16, z1 = 35.3, c = f.at((x0 + x1) / 2, (z0 + z1) / 2), hw = (x1 - x0) / 2, hd = (z1 - z0) / 2; banded(f, [x0, z0], [x0, z1], -1.5, 18.5); f.wall([x1, z0], [38.35, z0], -1.5, 16, brown, PL);
    for (const [turn, w, d] of [[0, hw, hd], [90, hd, hw], [180, hw, hd]]) {
      const g = c.at(0, 0, turn), n = g.near; banded(g, [-w, d], [w, d], turn === 180 ? 16 : -1.5, 18.5); g.wall([w, d - 0.36], [-w, d - 0.36], 17.2, 18.5, brown, PL); if (turn === 180) continue;
      for (const x of [-1.72, 1.72]) { if (turn && x < 0) { g.open(x, 0.3, d, 1.5, 2.9, door, { rise: 0.6, m: 0.22, proud: 0.1 }); label(n, x, 3.6, d, 2.2); for (let i = 0; i < 7; i++) g.box(x, d + 0.4 + i * 0.135, 2.4, 0.8 + i * 0.27, -1.6, 0.3 - i * 0.16, granite, PL); } else { g.open(x, 1.35, d, 1.6, 2.6, glass, { rise: 0.45, m: 0.2, proud: 0.1 }); label(n, x, 4.2, d, 2.4); } g.open(x, 5.5, d, 1.7, 3.5, glass, { rise: 0.75, m: 0.2, proud: 0.1 }); hood(n, x, 8.15, d, 1.12, 1.15, 0.2, 0.15, brown); }
      for (const x of [-1.5, 0, 1.5]) { g.open(x, 11.3, d, 1.02, 4, glass, { rise: 1.05, m: 0.13, proud: 0.1 }); hood(n, x, 14.15, d, 0.66, 1.3, 0.17, 0.15, brown); } n.box(0, d + 0.1, 2 * w + 0.12, 0.2, 10.9, 11.1, brown, PL); eye(n, -0.76, 16.2, d, 0.24, tan, wood); eye(n, 0.76, 16.2, d, 0.24, tan, wood);
      for (const e of [-1, 1]) { g.box(e * (w - 0.62), d + 0.07, 1.24, 0.18, 11.1, 18.7, brown, PL); n.box(e * (w - 0.62), d + 0.1, 1.34, 0.26, 13.7, 13.95, brown, PL); }
      corbels(n, -w + 1.3, w - 1.3, 17.2, d, brown, 0.56, 0.34); slab(g, 0, d + 0.14, 2 * w + 0.3, 0.44, 17.18, 17.55, brown); gable(g, n, 0, 1.3, 18, 19.4, 22, d - 0.14, d - 2.6, 1.05, 2.3);
      g.face([[-w, 18.5, d], [w, 18.5, d], [w, 18.5, d - 0.36], [-w, 18.5, d - 0.36]], tan, { out: [0, 1, 0] });
    }
    for (const [x, z] of [[-hw + 0.66, hd - 0.66], [hw - 0.66, hd - 0.66], [hw - 0.66, -hd + 0.66]]) { // the turrets
      const o = r => ngon(x, z, r, 8), p = c.at(x, z); c.prism(rect(x, z, 1.5, 1.5), 18.4, 18.95, brown, PL); c.prism(o(0.72), 18.9, 22.1, brown, NT); c.loft(o(0.72), 22, o(1), 22.55, tan, { flags: 16 }); c.prism(o(1), 22.55, 23.2, brown, PL); c.near.band(o(1), 22.62, 0.14, 0.07, tan); for (let i = 0; i < 8; i++) { const v = p.at(0, 0, i * 45); v.box(0, 0.82, 0.44, 0.24, 23.2, 23.7, brown, PL); if (i % 2 === 0) eye(v.near, 0, 21.3, 0.67, 0.2, tan, wood); }
    }
    const u = d => [[-hw + d, -hd + d], [-hw + d, hd - d], [hw - d, hd - d], [hw - d, -hd + d], [-hw + d, -hd + d]]; mansard(c, u(0.4), u(2.3), 18, 23, 5, 1); c.cap(u(2.3).slice(0, 4), 23, brown);
  }

  // ---- the wing of 1994 and the glazed link: the same stripes, square windows, pylons between the bays
  {
    const Z = 34.6, n = f.near; banded(f, [-34.6, Z], [-2, Z], -1.5, 18.4); banded(f, [-34.6, 21], [-34.6, Z], -1.5, 18.4); banded(f, [-2, Z], [-2, 25.1], -1.5, 18.4); banded(f, [-2, 25.1], [10.6, 25.1], -1.5, 17.4); f.wall([-2, 21], [-34.6, 21], -1.5, 23, back, yard); f.cap([[-34.2, 21], [-34.2, 30.6], [-6.8, 30.6], [-6.8, 21]], 23, brown);
    mansard(f, [[-34.6, 30.4], [-34.6, Z], [-2, Z], [-2, 20]], [[-31.6, 30.4], [-31.6, 30.45], [-7, 30.45], [-7, 20]], 18.4, 25.6, 9); f.wall([-7, 30.4], [-31.6, 30.4], 23, 25.6, brown, PL); f.wall([-7, 20], [-7, 30.4], 23, 25.6, brown, PL); mansard(f, [[-2, 25.1], [10.6, 25.1]], [[-2, 21.6], [10.6, 21.6]], 17.4, 23, 7);
    for (const x of [-31.5, -21.9, -12.3, -2.75]) { f.box(x, Z + 0.35, 1.6, 1.3, -1.5, 22, brown, PL); for (const y of [2.4, 5, 7.6, 10, 12.6, 14.4, 16.2, 18, 19.8]) n.box(x, Z + 0.4, 1.7, 1.3, y, y + 0.42, tan, PL); n.box(x, Z + 0.35, 1.8, 1.5, 21.6, 22.15, tan, PL); }
    const row = (g, x, z, s = 1) => { for (const [y, w, h] of [[14.1, 2.1, 2.1], [10.6, 0.8, 2.8], [7.2, 2.1, 2.7], [3.9, 2.1, 2.6]]) if (w < 1) for (const e of [-1, 1]) g.open(x + e * 0.62, y, z, w, h, sheet, { m: 0.12, proud: 0.1 }); else g.open(x, y, z, w * s, h, sheet, { m: 0.14, proud: 0.1 }); g.open(x, 0.2, z, 2.1 * s, 2.2, sheet, { m: 0.2, proud: 0.1 }); };
    for (const c of [-26.7, -17.1, -7.5]) { for (const o of [-2.75, 0, 2.75]) row(f, c + o, Z); dormer(c, Z - 0.3, 18.2); f.box(c, Z + 0.1, 7.6, 0.24, 17.6, 18.5, brown, PL); } for (const x of [0.4, 3, 5.6, 8.2]) row(f, x, 25.1, 0.8); dormer(4.3, 24.8, 17.2);
    const e = f.at(-34.6, 28, -90); row(e, 3.4, 0); f.box(-37, 23.8, 4.8, 9, -1.5, 21.5, back, yard);
    function dormer(x, z, y) { f.box(x, z - 1.4, 2.7, 2.8, y, y + 2.7, brown, NT); f.open(x, y + 0.35, z, 2, 2.1, sheet, { m: 0.16, proud: 0.1 }); f.face([[x - 1.35, y + 2.7, z], [x + 1.35, y + 2.7, z], [x, y + 4.7, z]], brown, OUT); eye(n, x, y + 3.35, z, 0.26, tan, wood); for (const e of [-1, 1]) f.face([[x + e * 1.5, y + 2.5, z + 0.12], [x, y + 4.75, z + 0.12], [x, y + 4.75, z - 3.6], [x + e * 1.5, y + 2.5, z - 2.8]], grey, { flags: 1, out: [e, 1, 0] }); }
  }

  // ---- what stands behind: offices round an atrium, a low hall to Orange Street
  f.box(8.5, 13.95, 26.6, 16.1, -1.5, 22.75, back, { ...yard, sides: j => j === 0 ? { plain: true } : null }); f.box(24.45, 24.2, 27.8, 4.82, -1.5, 17.4, back, { ...yard, sides: j => j === 0 ? false : null }); f.box(17.2, 21.4, 7.6, 9.4, 17, 26.35, brown, PL); f.box(23.5, 15, 4, 18.2, -1.5, 22.05, back, yard); f.box(28.6, 19, 6.6, 7, -1.5, 19, back, yard); f.box(-0.1, 7.6, 7.5, 15.6, 22.7, 25.3, sheet, PL);
  f.box(9.3, 2.75, 18.3, 6.3, -1.5, 16.5, back, yard); f.box(8.6, -17.5, 18.8, 34.2, -1.5, 12.3, back, yard); f.box(21.4, -14.2, 6.8, 40.6, -1.5, 12.4, back, { ...yard, top: false }); f.at(21.4, -14.2, 90).gable(0, 0, 40.6, 6.8, 12.4, 2.6, back, { ov: 0.2 });
}
