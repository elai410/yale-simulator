// The upper court of Davenport College, after photographs of 2014 to 2025: the gable over the way out to York Street, the terrace before the
// north range with its iron rails, the white lattice on that range's roof, and what grows here: the hedge round the lawn's end, ivy and shrubs
// behind the lodges' low walls, climbers over the walk in the west. All in the frames of davenport-pierson.js, which has the buildings.
import { rect } from '../landmark-kit.js';
import { block, copper, gardenWall, iron, onLand, roundel } from './college-parts.js';

// the flagstone walks round Davenport's great lawn: the survey's own outlines, cut so that no piece has a hole
const FLAGS = [
  [[-9.4, 0.2], [-9.4, 11.2], [-9.3, 10.7], [-8, 10.6], [-7.4, 11.1], [-7.2, 13.2], [-9.3, 13.3], [-9.4, 12.8], [-9.4, 19.5], [-8.2, 19.5], [-8, 21.5], [-7, 21.4], [-7, -0.2]],
  [[-9, -10.3], [-9, -8], [-2.7, -7.9], [-1.8, -7.7], [-1.6, -7.3], [-1.8, -6.8], [-3.7, -4.9], [-6.7, -0.3], [-7, -0.2], [-7, 21.4], [-1.3, 21], [-0.7, 19.7], [3.5, 21.1], [5, 21.2], [5, 18.4], [2.5, 17.5], [0.8, 16.6], [-0.7, 15.4], [-2, 14], [-3.1, 12.4], [-4.7, 8.9], [-5.1, 5.1], [-4.5, 1.3], [-3.8, -0.5], [-2.8, -2.1], [-1.6, -3.6], [1.3, -6], [5, -7.7], [5, -10.3]],
  [[17.7, -9.6], [17.8, -13.4], [17.6, -17], [8.2, -17], [7.6, -16.1], [6.8, -13.9], [6.6, -12.7], [7, -10.3], [5, -10.3], [5, -7.7], [15.1, -7.6], [14.7, 19], [8.1, 18.9], [6.1, 18.7], [5, 18.4], [5, 21.2], [14.3, 21.5], [14.1, 22.8], [17.8, 22.8], [18.2, 21.4], [27, 21.3], [27, 18.7], [16.8, 18.6], [17.4, -7.9], [27, -7.8], [27, -9.5]],
  [[44.3, -11], [44.3, -12.8], [41.2, -12.7], [40.7, -10.3], [34, -10.3], [34, -9.5], [27, -9.5], [27, -7.8], [39, -7.7], [40.7, -7], [43.8, -4.9], [46.3, -2.1], [47, -0.9], [47, -4.7], [43.6, -8.3], [47, -8.5], [47, -11]],
  [[39.6, 21.1], [39.6, 22.3], [37.5, 22.4], [37.5, 22.8], [44.6, 22.8], [44.7, 20.6], [47, 20.5], [47, 18.4], [44.7, 18.4], [47, 16], [47, 11], [43.7, 16], [42.6, 17], [39.9, 18.3], [37, 18.7], [27, 18.7], [27, 21.3]],
  [[50.8, -12.6], [50.8, -10.9], [47, -11], [47, -8.5], [50, -8.5], [49.8, -1.8], [47, -4.7], [47, -0.9], [48, 1.2], [48.7, 4.9], [48.5, 8.6], [47, 11], [47, 16], [49.7, 13.3], [49.8, 18.3], [47, 18.4], [47, 20.5], [50.9, 20.3], [50.9, 22.8], [55.6, 22.8], [55.6, 15.4], [53.2, 15.5], [53, 14.5], [53.2, 12.4], [53.7, 11.5], [54.4, 10.7], [55.6, 10.7], [55.6, -12.6]]];
const HEDGE = [[40.4, -6], [41.9, -5.1], [43.2, -4.1], [44.4, -2.9], [45.4, -1.6], [46.2, -0.1], [46.7, 1.5], [47.1, 3.2], [47.4, 5], [47.5, 6.7], [47.3, 8.3], [44.4, 13.1], [43.6, 14.2], [42.8, 15.2], [41.8, 16.1]], LEAVES = 9000; // along the lawn's end before the York Street wing

// The gable over the three arches, its front at z = 0.45 of the wing's court side c: stone from the shoulders up, a round window in a carved
// frame, two small ones, and a green beast rearing on either shoulder
export function courtGable(c, k, { wall, lime, sash }) {
  const F = k.F, n = c.near;
  // a beast's limb from p to q, thick r to R (drawn in the plane of x and y)
  const limb = (f, p, q, r, R, s) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(p[1] - q[1]) / L, (q[0] - p[0]) / L], c = [[1, 0], [0, 1], [-1, 0], [0, -1]], at = (o, w, [a, b]) => [o[0] + u[0] * a * w, o[1] + u[1] * a * w, (o[2] ?? 0) + b * w]; for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; f.face([at(p, r, a), at(p, r, b), at(q, R, b), at(q, R, a)], s, { out: [u[0] * (a[0] + b[0]), u[1] * (a[0] + b[0]), a[1] + b[1]] }); } };
  const A = 4.275, B = 3.3, y1 = 12.8, y2 = 14.35, yr = 15.6, z = 0.45, back = y => (11 - y) / 0.911, V = (l, z) => l.map(p => [...p, z]); c.face(V([[0, 11], [A, 11], [A, y1], [B, y1], [B, y2], [0, yr], [-B, y2], [-B, y1], [-A, y1], [-A, 11]], z), wall, { out: [0, 0, 1] });
  c.face(V([[0, yr], [B, y2], [B, 14.1], [-B, 14.1], [-B, y2]], z + 0.05), lime, { out: [0, 0, 1] }); n.face(V([[-1.15, 14.1], [-1.15, 13.85], [-0.8, 13.5], [-0.42, 13.22], [0.42, 13.22], [0.8, 13.5], [1.15, 13.85], [1.15, 14.1]], z + 0.05), lime, { out: [0, 0, 1] }); roundel(n, 0, 14.36, z + 0.06, 0.52, lime, { ring: 0.2 }); n.open(0, 11.15, z, 1, 1.5, sash, { m: 0.13, proud: 0.07 });
  for (const t of [-1, 1]) { const o = { out: [t, 0, 0] }, C = [[t * (B + 0.25), y2 - 0.08], [0, yr + 0.12], [0, yr - 0.2], [t * (B + 0.1), y2 - 0.32]]; c.face([[t * A, 11, z], [t * A, y1, z], [t * A, y1, back(y1)], [t * A, 11, 0]], wall, o); c.face([[t * B, y1, z], [t * B, y2, z], [t * B, y2, back(y2)], [t * B, y1, back(y1)]], wall, o); c.face([[t * B, y2, z], [0, yr, z], [0, yr, back(yr)], [t * B, y2, back(y2)]], wall, { flags: F.ROOF, out: [t, 1, 0] });
    n.face(V(C, z + 0.2), lime, { flags: F.TRIM, out: [0, 0, 1] }); n.face([...V(C.slice(0, 2), z + 0.2), ...V(C.slice(0, 2), 0).reverse()], lime, { flags: F.TRIM, out: [t, 2, 0] }); n.face([...V(C.slice(2), z + 0.2), ...V(C.slice(2), z).reverse()], lime, { flags: F.TRIM, out: [-t, -2, 0] });
    block(c, t * (A + B) / 2, z / 2 + back(y1) / 2 + 0.05, A - B + 0.16, z - back(y1) + 0.1, y1 - 0.02, y1 + 0.14, lime, 'flrtu'); block(n, t * (B - 0.2), z + 0.03, 0.44, 0.06, y1 - 0.1, 14.1, lime, 'flr'); n.loft(rect(t * (B + 0.22), 0.2, 0.44, 0.5), y1 + 0.14, rect(t * (B + 0.06), 0.2, 0.12, 0.5), 14, lime, { flags: F.TRIM });
    roundel(n, t * 2.38, 11.8, z + 0.02, 0.27, lime, { ring: 0.13, n: 10 });
    const b = n.at(t * 3.98, 0.12, t > 0 ? 180 : 0, y1 + 0.14), G = copper(k); for (const [p, q, r, R] of [[[-0.2, 0.68], [0.12, 1.22], 0.24, 0.23], [[0.1, 1.15], [0.02, 1.66], 0.2, 0.12], [[-0.04, 1.68], [0.32, 1.56], 0.12, 0.07], [[0.06, 1.74], [0.14, 2.12], 0.035, 0.01], [[-0.26, 0.62], [-0.52, 0.82], 0.05, 0.05], [[-0.52, 0.82], [-0.5, 0.3], 0.05, 0.09], ...[-0.11, 0.11].flatMap(e => [[[-0.2, 0.7, e], [0, 0.36, e], 0.15, 0.08], [[0, 0.36, e], [-0.2, 0, e], 0.08, 0.06], [[0.14, 1.2, e], [0.46, 1.16 + e, e], 0.09, 0.06], [[0.46, 1.16 + e, e], [0.5, 0.86 + e, e], 0.06, 0.05]])]) limb(b, p, q, r, R, G); }
}

export function davenportCourt(D, k, { wall, lime, white }) {
  const F = k.F, plain = { plain: true }, flat = c => k.style('georgian', { wall: c, trim: c, roof: c, mat: 'plain', roofMat: 'plain', base: null, cornice: null, win: { type: 'none' } }), evergreen = flat('#4d6b41'), leaf = flat('#5a7f48'), ivy = flat('#5f7f42');
  // a rounded shrub, r wide and h high, on the land at (x, z)
  const shrub = (f, x, z, r, h, s) => onLand(f, x, z).near.lathe(0, 0, [[r * 0.8, -0.2], [r, h * 0.42], [r * 0.85, h * 0.76], [r * 0.45, h * 0.95], [0, h]], s, { n: 7, soft: true });
  // iron railings from p to q at y; on a stair they slope from y to Y
  const railing = (f, p, q, y, Y = y, h = 0.92) => { const I = iron(k), L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = f.near.at(...p, -Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI, y), up = x => (Y - y) * x / L, m = Math.round(L / 0.17);
    for (const [a, b] of [[0.08, 0.12], [h - 0.05, h]]) for (const [u, v, o] of [[[a, 0.025], [b, 0.025], [0, 0, 1]], [[a, -0.025], [b, -0.025], [0, 0, -1]], [[b, -0.025], [b, 0.025], [0, 1, 0]]]) n.face([[0, u[0], u[1]], [L, up(L) + u[0], u[1]], [L, up(L) + v[0], v[1]], [0, v[0], v[1]]], I, { out: o });
    for (let i = 1; i < m; i++) { const x = i * L / m; block(n, x, 0, 0.03, 0.03, up(x) + 0.1, up(x) + h - 0.04, I, 'fb'); } for (const x of [0, L]) { block(n, x, 0, 0.09, 0.09, up(x) - 0.1, up(x) + h + 0.1, I, 'fblrt'); n.ball(x, 0, up(x) + h + 0.18, 0.09, I, { n: 6, m: 4 }); } };

  // the north range: a white lattice of crosses along its roof, from chimney to chimney
  { const n = D.at(0, -26.62, 0, 18.36).near, o = { flags: F.TRIM, out: [0, 0, 1] }; for (const [a, b, m] of [[-7.4, 5.2, 5], [6.2, 17.8, 5], [18.8, 31.7, 5]]) { const l = (b - a) / m; for (const y of [0.12, 1]) block(n, (a + b) / 2, 0, b - a, 0.08, y, y + 0.09, white, 'fbtu');
      for (let i = 0; i <= m; i++) block(n, a + i * l, 0, 0.13, 0.13, -0.3, 1.16, white, 'fblrt'); for (let i = 0; i < m; i++) { const x = a + (i + 0.5) * l, u = l / 2 - 0.05, bar = (x0, y0, x1, y1) => { for (const e of [-1, 1]) n.face([[x0, y0, e * 0.03], [x1, y1, e * 0.03], [x1, y1 + 0.09, e * 0.03], [x0, y0 + 0.09, e * 0.03]], white, { ...o, out: [0, 0, e] }); };
        for (const t of [-1, 1]) { bar(x - u, t < 0 ? 0.2 : 0.92, x + u, t < 0 ? 0.92 : 0.2); bar(x, t < 0 ? 0.32 : 0.8, x + u / 2, 0.56); bar(x - u / 2, 0.56, x, t < 0 ? 0.32 : 0.8); } } } }

  // the terrace before it: open below on stone piers, iron rails round it and up its two flights
  for (const [x, a, b] of [[9.41, 8.69, 10.13], [16.42, 15.7, 17.14]]) {
    for (const [q, z] of [[a, -17], [b, x > 12 ? -17 : -15.5]]) { const y = u => 0.36 + (-13.3 - u) * 0.51, S = [[-13.3, -1.2], [-13.3, y(-13.3)], [z, y(z)], [z, -1.2]]; for (const e of [-0.1, 0.1]) D.face(S.map(([u, h]) => [q + e, h, u]), wall, { out: [e, 0, 0] }); D.face([[q - 0.1, y(-13.3), -13.3], [q + 0.1, y(-13.3), -13.3], [q + 0.1, y(z), z], [q - 0.1, y(z), z]], lime, { out: [0, 1, 0.1] }); D.face([[q - 0.1, -1.2, -13.3], [q + 0.1, -1.2, -13.3], [q + 0.1, y(-13.3), -13.3], [q - 0.1, y(-13.3), -13.3]], wall, { out: [0, 0, 1] }); railing(D, [q, -13.4], [q, z], y(-13.4), y(z)); } }
  D.wall([10.03, -17.08], [13.99, -17.08], -1.5, 1.7, wall, plain); block(D, 12.01, -16.33, 3.96, 1.52, 1.66, 2.05, lime, 'fru'); for (const x of [10.27, 11.4, 12.62, 13.75]) { block(D, x, -15.81, 0.4, 0.4, -1.2, 1.66, lime); block(D.near, x, -15.81, 0.5, 0.5, 1.5, 1.66, lime, 'fblru'); }
  for (const [p, q] of [[[10.13, -15.69], [13.87, -15.69]], [[13.87, -15.69], [13.87, -17]], [[13.87, -17], [15.7, -17]], [[10.13, -15.69], [10.13, -17]], [[17.14, -17], [17.14, -21.6]], [[8.69, -17], [8.69, -22.7]]]) railing(D, p, q, 2.05);

  // what climbs over the walk in the west: a loose fringe of leaves along the beam, some of it down one post, shrubs in the strips of earth before it
  { const c = D.at(-9.32, 2.9, 90);
    for (const [x0, x1] of [[-15.3, -9.4], [-3.6, 13.2]]) { const m = Math.round((x1 - x0) / 0.5), w = i => 0.05 * Math.sin(i * 1.9 + x0) + 0.05 * Math.sin(i * 0.83); c.near.sheet([[3.5, 0.06], [3.4, 0.34], [3.02, 0.44], [2.72, 0.3], [2.62, 0.06]].map(([y, z], j) => Array.from({ length: m + 1 }, (_, i) => { const e = i && i < m ? 1 : 0.15; return [x0 + (x1 - x0) * i / m, 3.05 + (y - 3.05 + w(i) * (0.4 + j * 0.45)) * e, 0.08 + (z - 0.08 + (j % 4 ? w(i * 2 + j) * 0.5 : 0)) * e]; })), ivy, { flags: F.PLAIN | F.ROUND, out: [0, 0, 1] }); }
    c.near.lathe(-15.1 + 5 * 2.575, -0.2, [[0.24, -0.3], [0.17, 0.8], [0.21, 1.5], [0.18, 2.2], [0.34, 2.9]], ivy, { n: 6, soft: true }); for (const [x, z, r, h] of [[-8.3, 1.1, 0.6, 0.75], [-9.5, 1.2, 0.65, 0.9], [4.2, 0.8, 0.5, 0.6], [5.4, 0.8, 0.6, 0.8], [6.7, 0.8, 0.5, 0.65], [8.1, 0.8, 0.6, 0.8], [9.4, 0.8, 0.55, 0.65]]) shrub(c, x, z, r, h, leaf); }

  // ivy and shrubs between the lodges and their low walls
  gardenWall(D, [[0.3, -10.6], [5.6, -10.6]], 0.7, wall, lime, { th: 0.34 });
  for (const [a, b, z = -10.9] of [[19.1, 23.8], [29.2, 34.2], [35.4, 40.5], [44.5, 46.2], [0.3, 5.5, -10.8]]) { const m = Math.round((b - a) / 0.6), g = onLand(D, (a + b) / 2, (z - 12.5) / 2); D.pave(rect((a + b) / 2, (z - 12.5) / 2, b - a, z + 12.5), null);
    g.near.sheet(Array.from({ length: 5 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => [(j / m - 0.5) * (b - a), i % 4 && j && j < m ? 0.34 + 0.09 * Math.sin(j * 1.7 + i * 2.1 + a) : 0.02, (i / 4 - 0.5) * (z + 12.5)])), ivy, { flags: F.PLAIN | F.ROUND });
    for (let x = a + 0.7, i = 0; x < b - 0.4; x += 1.15, i++) shrub(D, x, z - 0.75 - 0.25 * (i % 2), 0.42 + 0.06 * (i * 7 % 3), 0.85 + 0.14 * (i * 5 % 3), i % 3 ? leaf : evergreen); }

  // the flagstone walks, and along the lawn's end the evergreen hedge, one loose mass: a swelling and sinking section drawn along the line, in leaf
  const S = [], step = 0.55; let left = 0; for (let j = 1; j < HEDGE.length; j++) { const [p, q] = [HEDGE[j - 1], HEDGE[j]], L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; for (; left < L; left += step) S.push([p[0] + u[0] * left, p[1] + u[1] * left]); left -= L; }
  const n = S.length - 1, side = S.map((_, i) => { const a = S[Math.max(0, i - 2)], b = S[Math.min(n, i + 2)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(a[1] - b[1]) / L, (b[0] - a[0]) / L]; });
  for (let i = 0; i < n; i += 4) { const l = S.map(([x, z], j) => [x, z, ...side[j]]).slice(i, i + 5); D.pave([...l.map(([x, z, a, b]) => [x + a * 0.8, z + b * 0.8]), ...l.reverse().map(([x, z, a, b]) => [x - a * 1.4, z - b * 1.4])], '#75674f'); } // earth, as far as the flagstones over it
  for (const r of FLAGS) D.pave(r, '#9fa9b1', 'slabs');
  const hull = S.map(([x, z], i) => { const P = D.pt([x, 0, z]), y = k.ground(P[0], P[2]) - D.y, end = Math.sin(Math.min(1, (Math.min(i, n - i) + 0.25) / 2.5) * Math.PI / 2), w = end * (0.9 + 0.12 * Math.sin(i * 1.15) + 0.07 * Math.sin(i * 0.47 + 1)), h = (0.35 + 0.65 * end) * (0.94 + 0.09 * Math.sin(i * 1.3 + 2) + 0.07 * Math.sin(i * 0.37));
    return [[-0.86, -0.3], [-0.7, 0.45], [-0.54, 0.88], [-0.2, 1.14], [0.2, 1.14], [0.54, 0.88], [0.7, 0.45], [0.86, -0.3]].map(([e, v], j) => { const d = e * w + (j > 1 && j < 6 ? 0.05 * Math.sin(i * 1.7 + j * 2) * end : 0); return [x + side[i][0] * d, y + v * (v > 0 ? h + 0.05 * Math.sin(i * 1.4 + j * 1.9) : 1), z + side[i][1] * d]; }); });
  D.near.sheet(hull, flat('#35502f'), { flags: F.PLAIN | F.ROUND });
  // its leaves: small sprigs standing off that dark core, lit as the core is, longer and looser along the top
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), minus = (p, q) => p.map((v, i) => v - q[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = v => { const l = Math.hypot(...v) || 1; return v.map(e => e / l); }, tones = ['#4d6b41', '#567a45', '#68894c'].map(flat), q = D.near.part;
  for (let m = 0; m < LEAVES; m++) { const i = Math.min(n - 1, Math.floor(rnd() * n)), j = Math.floor(rnd() * 7), t = rnd(), u = rnd(), A = hull[i], B = hull[i + 1], p = mix(mix(A[j], B[j], t), mix(A[j + 1], B[j + 1], t), u); let N = unit(cross(minus(B[j], A[j]), minus(A[j + 1], A[j]))); if (N[1] < -0.2 || N[0] * (p[0] - S[i][0]) + N[2] * (p[2] - S[i][1]) + N[1] * 0.5 < 0) N = N.map(v => -v);
    const top = Math.max(0, N[1]), wild = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], way = unit([N[0] * 0.5 + wild[0] * 1.8, 0.25 + top * 0.3 + wild[1] * 1.6, N[2] * 0.5 + wild[2] * 1.8]), L = 0.14 + 0.08 * rnd() + 0.04 * top, wide = unit(cross(way, unit(N.map((v, e) => v + wild[2 - e] * 0.5)))).map(v => v * L * 0.29), o = p.map((v, e) => v + N[e] * (0.1 * rnd() - 0.02 + top * 0.12 * rnd() * rnd()) - way[e] * L * 0.3), c = o.map((v, e) => v + way[e] * L * 0.45);
    q.face(...D.dir(unit(N.map((v, e) => v + wild[e] * 0.45))), tones[Math.floor(rnd() * 1.6 + top * 1.4)], F.PLAIN | F.ROUND).flat([o, c.map((v, e) => v + wide[e]), o.map((v, e) => v + way[e] * L), c.map((v, e) => v - wide[e])].map(P => D.pt(P))); }
}
