// East of the Green: State Street Station with its canopies and the footbridge over the tracks, Union Station's brick, and three
// Catholic churches whose towers stand over the roofs of Wooster Square, State Street and the Hill.
import { offset, rect } from '../landmark-kit.js';

const RAD = Math.PI / 180, MIKE = [905.77, 580.17, -0.6, -5.4], STAN = [1005.37, -216.57, 40.53, -3.5], TONY = [-336.17, 986.59, 44.44, -0.9]; // the churches' frames
const place = ([x, z, deg], r) => r.map(([u, v]) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [x + u * c + v * s, z - u * s + v * c]; });
export const name = 'Stations and steeples', replaces = ['w737140456', 'm6182', 'm1438', 'm1437']; // State Street Station
export const cuts = [place(MIKE, rect(-19.4, -3.9, 1.2, 1.2)), place(STAN, rect(-5.5, -6.2, 0.6, 0.6)), place(STAN, rect(-5.2, 8.3, 0.6, 0.6)), place(TONY, rect(-7.2, 15.3, 1.6, 2.4))]; // two flat towers, a gable the scan pulled up into a spike, and a roof it drew on past its ridge
const flat = { roof: '#a19b91', roofMat: 'flat', cornice: null, base: null, eave: 0, door: 0, ground: 'same' }, none = { type: 'none' };
const CREAM = { wall: '#d0c6ae', mat: 'plain', trim: '#dbd3bf', roof: '#857b74', roofMat: 'shingle', glass: '#59636a', parapet: 0, eave: 0.3, door: 0 }, BUFF = { wall: '#ab9a80', mat: 'brick', trim: '#d9ccb0', roof: '#7a726c', roofMat: 'slate', glass: '#4f5660', eave: 0.2, door: 0 }, BRICK = { wall: '#99604c', mat: 'brick', trim: '#d6cab2', roof: '#7a716b', roofMat: 'shingle', glass: '#4f5660', eave: 0.3, door: 0 };
export const styles = {
  w251440833: ['limestone', { ...CREAM, win: { type: 'arched', w: 1.7, h: 6.4, sp: 4.3, sill: 2.9 }, floorH: 12, base: { h: 1.2, col: '#7f5d4f' }, cornice: { h: 0.8, col: '#dbd3bf' } }], // Saint Michael's
  w230176707: ['brownBrick', { ...BUFF, win: { type: 'arched', w: 1.6, h: 4.2, sp: 3.9, sill: 2.4 }, floorH: 8, base: { h: 1.2, col: '#b3a78f' } }], // Saint Stanislaus
  w174763824: ['georgian', { ...BRICK, win: { type: 'arched', w: 1.4, h: 4, sp: 3.8, sill: 2.4 }, floorH: 8.5, base: { h: 1, col: '#b9ac95' }, cornice: { h: 0.5, col: '#d6cab2' } }], // Saint Anthony's
  m6400: ['georgian', { ...flat, wall: '#9b5d49', trim: '#4a4d4c', glass: '#4b545c', win: { type: 'arched', w: 3.6, h: 7.4, sp: 6.4, sill: 4.4 }, floorH: 14.5, base: { h: 3.4, col: '#cfc2a8' }, cornice: { h: 1.6, col: '#d3c7ad' } }], // Union Station (Cass Gilbert, 1920)
};
const slab = (f, x, z, w, d, y0, y1, s, o) => f.box(x, z, w, d, y0, y1, s, { plain: true, ...o });
const bar = (f, a, b, t, s, N) => { const d = b.map((v, i) => v - a[i]), L = Math.hypot(...d), w = [d[1] * N[2] - d[2] * N[1], d[2] * N[0] - d[0] * N[2], d[0] * N[1] - d[1] * N[0]].map(v => v / L * t / 2), P = [[a, -1], [b, -1], [b, 1], [a, 1]].map(([p, q]) => p.map((v, i) => v + q * w[i])); for (const q of [1, -1]) f.face(P, s, { out: N.map(v => v * q) }); }; // a flat steel bar, seen from both sides (N: the way its broad side faces)

// State Street Station (2002): a brick terrace over the cutting, two green barrel vaults on tapering piers, and a glazed footbridge
// with blue trusses to the far platform. You can walk across, and down to both platforms.
function stateStreet(k) {
  k.home(460, 585); const f = k.at(445, 545, -29.66, -5.7), n = f.near, TOP = 2, DECK = -4.25, X = [1, 0, 0], Z = [0, 0, 1]; // -x is State Street; the tracks lie 5.4 m below it
  const brick = k.style('georgian', { ...flat, wall: '#8a6a5d', win: none }), tan = k.style('concrete', { ...flat, wall: '#b4a58c', trim: '#a99a82', mat: 'plain', roof: '#b4a58c', win: none }), blue = k.style('glassy', { ...flat, wall: '#566d85', trim: '#566d85', mat: 'plain', roof: '#566d85', win: none });
  const green = k.style('glassy', { ...flat, wall: '#6b9c9b', roof: '#6b9c9b', roofMat: 'metal', win: none }), gold = k.style('concrete', { ...flat, wall: '#b1954f', mat: 'plain', roof: '#b1954f', win: none }), mesh = k.style('concrete', { ...flat, wall: '#7c705a', mat: 'plain', win: none }), glass = k.style('glassy', { ...flat, wall: '#566d85', trim: '#5f768d', glass: '#7e9aa1', floorH: 3.1, win: { type: 'curtain_wall', w: 1.3, h: 2.8, sp: 1.5, sill: 0.05 } });
  // the terrace, its stairs up from the street (west) and from the north, the brick posts along its edges
  for (const [x, z, w, d] of [[22.4, 27, 9.2, 8.4], [25.1, 37.6, 9, 12.8]]) { slab(f, x, z, w, d, -5, TOP, brick, { roof: tan }); }
  slab(f, 34, 25.2, 14, 5.6, 1.5, TOP, tan); f.cap(rect(34, 25.2, 14, 5.6), 1.5, tan, { up: false, flags: k.F.TRIM });
  for (let i = 0; i < 10; i++) { const y = TOP - i * 0.17; slab(f, 22.1, 22.8 - (i + 0.5) * 0.33, 7.2, 0.33, -3.4, y, tan, { roof: tan, sides: j => j ? null : false }); slab(f, 20.6 - (i + 0.5) * 0.33, 37.6, 0.33, 9.6, -1.5, y, tan, { roof: tan, sides: j => j === 1 ? false : null }); }
  for (const [x, z, w, d] of [[18.2, 21, 0.7, 3.8], [26, 21, 0.7, 3.8], [18.9, 32.5, 3.6, 0.7], [18.9, 42.7, 3.6, 0.7]]) slab(f, x, z, w, d, -3.4, 1.5, brick, { roof: tan });
  { // the paved yard at the foot of the north stairs, with its low wall: the bare ground of the scan falls away under it, towards the tracks
    const lift = z => 0.28 - (19.6 - z) * 0.053, top = (x, z) => [x, lift(z), z], low = (x, z) => [x, -3.4, z]; f.face([top(17, 19.6), top(25.7, 19.6), top(25.7, 12.4), top(17, 12.4)], tan, { out: [0, 1, 0] }); f.face([low(17, 12.4), low(25.7, 12.4), top(25.7, 12.4), top(17, 12.4)], brick, { out: [0, 0, -1] }); f.face([low(17, 12.4), low(17, 19.6), top(17, 19.6), top(17, 12.4)], tan, { out: [-1, 0, 0] });
    slab(f, 25.72, 15.8, 0.45, 6.84, -3.4, 1, brick, { roof: tan }); f.pave([[17, 19.6], [25.7, 19.6], [25.7, 12.4], [17, 12.4]], '#b4a58c');
  }
  for (const x of [18.9, 22.1, 25.3]) { bar(n, [x, TOP + 0.95, 22.9], [x, 1.25, 19.6], 0.09, blue, X); for (const [y, z] of [[TOP, 22.8], [0.35, 19.7]]) slab(n, x, z, 0.07, 0.07, y - 0.1, y + 0.95, blue, { top: false }); }
  for (const z of [33.2, 37.6, 42]) { bar(n, [20.7, TOP + 0.95, z], [17.4, 1.25, z], 0.09, blue, Z); for (const [y, x] of [[TOP, 20.6], [0.35, 17.5]]) slab(n, x, z, 0.07, 0.07, y - 0.1, y + 0.95, blue, { top: false }); }
  const post = (x, z) => { slab(n, x, z, 0.75, 0.75, TOP, 3.85, brick); slab(n, x, z, 0.92, 0.92, 3.85, 4.15, tan); };
  for (const z of [39.4, 43.4]) post(29.1, z); for (const x of [21.2, 25.2]) post(x, 43.5); post(18.3, 30.6); post(26.6, 23.4);
  for (const [a, b, N] of [[[29.1, 39.8], [29.1, 43], X], [[21.6, 43.5], [24.8, 43.5], Z], [[25.6, 43.5], [28.7, 43.5], Z]]) { const p = (q, y) => [q[0], y, q[1]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; bar(n, p(a, 2.3), p(b, 2.3), 0.12, blue, N); bar(n, p(a, 3.6), p(b, 3.6), 0.12, blue, N); bar(n, p(a, 2.3), p(b, 3.6), 0.1, blue, N); bar(n, p(a, 3.6), p(b, 2.3), 0.1, blue, N); bar(n, p(m, 2.2), p(m, 3.95), 0.14, blue, N); }
  // the two barrel vaults: a green sheet, blue rims with spokes, a yellow beam on four piers
  for (const [x, z0, z1] of [[21.9, 20.9, 30.6], [25.3, 31, 43.6]]) {
    const R = 5.75, H = 4.6, a = i => (i / 10 - 0.5) * 2 * Math.asin(H / R), arc = (r, i) => [x + r * Math.sin(a(i)), 7.8 - R + r * Math.cos(a(i))], pts = r => Array.from({ length: 11 }, (_, i) => arc(r, i)), o = pts(R), q = pts(R - 0.42), y = o[0][1];
    f.sheet([z0, z1].map(z => o.map(p => [p[0], p[1], z])), green, { both: true });
    for (const [z, s] of [[z0, 1], [z1, -1]]) { const Zs = z + s * 0.03; for (let i = 0; i < 10; i++) for (const t of [1, -1]) f.face([[...o[i], Zs], [...o[i + 1], Zs], [...q[i + 1], Zs], [...q[i], Zs]], blue, { out: [0, 0, t] });
      for (const t of [1, -1]) f.face(q.map(p => [...p, z + s * 0.12]), mesh, { out: [0, 0, t] }); for (const i of [2, 5, 8]) bar(n, [x, y, z - s * 0.02], [...q[i], z - s * 0.02], 0.26, blue, Z); bar(n, [x - H + 0.3, y + 0.05, z - s * 0.04], [x + H - 0.3, y + 0.05, z - s * 0.04], 0.3, blue, Z);
      slab(f, x, z + s * 1.5, 2 * H - 1.4, 0.3, y - 0.62, y - 0.05, gold, { roof: gold }); f.cap(rect(x, z + s * 1.5, 2 * H - 1.4, 0.3), y - 0.62, gold, { up: false, flags: k.F.PLAIN });
      for (const t of [-1, 1]) { const X0 = x + t * 3.1, Zp = z + s * 1.5; f.loft(rect(X0, Zp, 1.15, 1.15), TOP, rect(X0, Zp, 0.8, 0.8), TOP + 2, tan, { flags: k.F.PLAIN }); f.loft(rect(X0, Zp, 0.8, 0.8), TOP + 2, rect(X0, Zp, 1.2, 1.2), y - 0.6, tan, { flags: k.F.PLAIN }); } }
    for (const t of [-1, 1]) slab(f, x + t * 3.1, (z0 + z1) / 2, 0.3, z1 - z0 - 3.2, y - 0.6, y - 0.1, gold, { roof: gold });
  }
  // the footbridge: a deck, a low green roof, blue trusses you see through
  const A = 29.4, B = 62.2, z0 = 34.5, z1 = 38.3, mz = (z0 + z1) / 2, side = (z, N) => { bar(f, [A, 2.2, z], [B, 2.2, z], 0.7, blue, N); bar(f, [A, 4.35, z], [B, 4.35, z], 0.4, blue, N); bar(n, [A, 3.15, z], [B, 3.15, z], 0.14, blue, N); for (let i = 0; i <= 8; i++) { const x = A + (B - A) * i / 8, w = (B - A) / 8; bar(n, [x, 2, z], [x, 4.4, z], 0.2, blue, N); if (i < 8) bar(n, [x, i % 2 ? 4.3 : 2.4, z], [x + w, i % 2 ? 2.4 : 4.3, z], 0.16, blue, N); } };
  slab(f, (A + B) / 2, mz, B - A, z1 - z0, 1.35, TOP, blue, { roof: tan }); f.cap(rect((A + B) / 2, mz, B - A, z1 - z0), 1.35, tan, { up: false, flags: k.F.TRIM }); side(z0, Z); side(z1, Z);
  f.gable((A + B) / 2, mz, B - A, z1 - z0, 4.5, 0.75, green, { ov: 0.35, ends: blue }); f.cap(rect((A + B) / 2, mz, B - A, z1 - z0), 4.48, tan, { up: false, flags: k.F.TRIM }); slab(f, 45.4, mz, 1.1, 2.2, -5.8, 1.4, tan, { top: false });
  // the lift tower and the glazed link behind the terrace; a landing over the far platform
  f.prism(rect(36.3, 31, 8.6, 5.6), -5.8, 7.4, glass, { top: false, foot: -4.2 }); f.spire(rect(36.3, 31, 9.6, 6.6), 7.4, 10.9, green); f.cap(rect(36.3, 31, 9.6, 6.6), 7.4, blue, { up: false, flags: k.F.TRIM });
  f.gable(33.4, 25.2, 14.6, 5.6, 4.9, 0.7, green, { ov: 0.3, ends: blue }); f.cap(rect(33.4, 25.2, 14.6, 5.6), 4.88, tan, { up: false, flags: k.F.TRIM }); for (const x of [27.4, 31, 34.6, 40.8]) for (const z of [22.6, 27.8]) slab(n, x, z, 0.2, 0.2, TOP, 4.9, blue, { top: false }); bar(f, [27.2, 2.45, 22.5], [35, 2.45, 22.5], 0.9, blue, Z); bar(f, [40.9, 2.45, 22.5], [40.9, 2.45, 27.9], 0.9, blue, X);
  slab(f, 65.6, 35.7, 6.8, 7.8, 1.4, TOP, tan); f.cap(rect(65.6, 35.7, 6.8, 7.8), 1.4, tan, { up: false, flags: k.F.TRIM }); f.spire(rect(65.6, 35.7, 8, 9), 4.9, 8.3, green); f.cap(rect(65.6, 35.7, 8, 9), 4.9, blue, { up: false, flags: k.F.TRIM });
  for (const x of [62.6, 67.9]) for (const z of [32, 39.4]) slab(f, x, z, 0.3, 0.3, -5.8, 4.9, blue, { top: false }); bar(f, [68.9, 2.5, 31.9], [68.9, 2.5, 39.5], 1, blue, X); for (const [z, a, b] of [[31.9, 63.4, 66.4], [39.5, 64.7, 67.7]]) bar(f, [62.3, 2.5, z], [a, 2.5, z], 1, blue, Z), bar(f, [b, 2.5, z], [68.9, 2.5, z], 1, blue, Z);
  // the stairs down: treads between blue sides, a green roof that follows them
  const flight = (x, z, s, w, run) => { const N = 18, h = (TOP - DECK) / N, d = run / N, p = (X0, Y, i) => [X0, Y, z + s * i * run]; for (let i = 0; i < N; i++) { const y = TOP - (i + 1) * h, Zt = z + s * i * d; f.face([[x - w / 2, y, Zt], [x + w / 2, y, Zt], [x + w / 2, y, Zt + s * d], [x - w / 2, y, Zt + s * d]], tan, { out: [0, 1, 0] }); if (i) f.face([[x - w / 2, y, Zt], [x + w / 2, y, Zt], [x + w / 2, y + h, Zt], [x - w / 2, y + h, Zt]], tan, { flags: k.F.TRIM, out: [0, 0, s] }); }
    for (const t of [-1, 1]) { const X0 = x + t * w / 2; for (const q of [1, -1]) f.face([p(X0, TOP - 0.7, 0), p(X0, TOP + 1, 0), p(X0, DECK + 1, 1), p(X0, DECK - 0.3, 1)], blue, { out: [q, 0, 0] }); for (const i of [0.5, 1]) slab(n, X0, z + s * i * run, 0.16, 0.16, TOP + (DECK - TOP) * i, TOP + (DECK - TOP) * i + 2.75, blue, { top: false }); }
    const e = w / 2 + 0.3, r = [[x - e, TOP + 2.75, z], [x + e, TOP + 2.75, z], [x + e, DECK + 2.7, z + s * run], [x - e, DECK + 2.7, z + s * run]]; f.face(r, green, { flags: k.F.ROOF, out: [0, 1, 0] }); f.face(r.map(v => [v[0], v[1] - 0.12, v[2]]), tan, { flags: k.F.TRIM, out: [0, -1, 0] }); };
  flight(37.7, 22.4, -1, 3.2, 10.4); flight(64.9, 31.8, -1, 3, 11.2); flight(66.2, 39.6, 1, 3, 11.2);
  // the platforms, slanting a little with the tracks (those are drawn with the railway: bridges.js), their yellow edges and flat canopies
  for (const [edge, back, t] of [[[[44.5, -22.5], [45.9, 0], [48.3, 32.7], [51.9, 80.8]], [[45.1, 81.4], [42.4, 48], [36.2, 40], [36.2, -22.5]], -1], [[[61.6, 2.6], [61.7, 19.7], [62.2, 35.2], [63.2, 50.3], [66, 86.4]], [[72.3, 86], [69.3, 50.3], [67.1, 19], [65.9, 1.9]], 1]]) {
    f.prism([...edge, ...back], -6.4, DECK, tan, { plain: true }); const p = ([x, z], d) => [x + t * d, DECK + 0.05, z]; for (let i = 0; i + 1 < edge.length; i++) n.face([p(edge[i], 0.15), p(edge[i + 1], 0.15), p(edge[i + 1], 0.75), p(edge[i], 0.75)], gold, { out: [0, 1, 0] });
  }
  for (const [a, x0, x1, b, x2, x3, y0, y1] of [[-22.5, 37.6, 44.3, 10.4, 39.6, 46.5, -0.7, 0.9], [12.9, 40.3, 46.6, 34, 41.6, 47.4, -0.6, 0.9], [39, 41, 47.2, 61, 40.7, 45.8, -0.6, 0.6], [3, 61.7, 66.4, 20.4, 62, 67, -0.3, -0.6], [51.4, 63.6, 69.4, 86, 66.2, 71.6, -0.3, -0.6]]) {
    const r = [[x0, y0, a], [x1, y1, a], [x3, y1, b], [x2, y0, b]]; f.face(r, green, { flags: k.F.ROOF, out: [0, 1, 0] }); f.face(r.map(v => [v[0], v[1] - 0.22, v[2]]), tan, { flags: k.F.TRIM, out: [0, -1, 0] });
    for (const [P, Q, N] of [[r[0], r[3], X], [r[1], r[2], X], [r[0], r[1], Z], [r[2], r[3], Z]]) bar(f, [P[0], P[1] - 0.1, P[2]], [Q[0], Q[1] - 0.1, Q[2]], 0.26, blue, N);
    const c = Math.round((b - a) / 8); for (let i = 0; i < c; i++) { const t = (i + 0.5) / c; slab(n, (x0 + x1 + (x2 + x3 - x0 - x1) * t) / 2 - 0.4, a + t * (b - a), 0.24, 0.24, DECK, (y0 + y1) / 2 - 0.1, blue, { top: false }); }
  }
  // three gantries carry the wires over all the tracks: masts and a lattice beam, as along the rest of the line
  const steel = k.style('concrete', { mat: 'plain', eave: 0, parapet: 0, base: null, win: none, wall: '#6d6a63', trim: '#6d6a63', roof: '#7b7871' });
  for (const [x0, z0, x1, z1, y] of [[37.5, -17.3, 73.6, -20.3, 2.9], [39.8, 11.6, 75.6, 9.8, 3.5], [46.8, 52.4, 73.8, 50.1, 3.7]]) {
    const L = Math.hypot(x1 - x0, z1 - z0), g = n.at((x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(z0 - z1, x1 - x0) / RAD), N = 2 * Math.round(L / 3.2), w = L / N, up = i => i % 2 ? y - 0.06 : y - 0.89;
    for (const t of [-1, 1]) slab(g, t * L / 2, 0, 0.32, 0.32, -5.8, y + 0.35, steel); for (const h of [y - 0.89, y - 0.06]) slab(g, 0, 0, L, 0.16, h - 0.06, h + 0.06, steel);
    for (let i = 0; i < N; i++) bar(g, [i * w - L / 2, up(i), 0], [(i + 1) * w - L / 2, up(i + 1), 0], 0.1, steel, Z);
  }
}

// Saint Michael's on Wooster Square: cream stucco, a square belfry open on four sides and a small grey dome with a gilt cross.
function saintMichael(k) {
  k.home(886, 577); const f = k.at(...MIKE), n = f.near, stone = k.style('limestone', { ...CREAM, roof: '#99a1a6', roofMat: 'metal', win: none }), hollow = k.style('limestone', { ...CREAM, wall: '#6b6455', win: none }), arched = k.style('limestone', { ...CREAM, glass: '#5b6a78', win: { type: 'arched' } }), rose = k.style('limestone', { ...CREAM, glass: '#4f6f96', win: { type: 'rose' } }), door = k.style('limestone', { ...CREAM, doorCol: '#6a4333', win: { type: 'door' } }), brown = k.style('brownstone', { wall: '#7f5d4f', win: none });
  const x = -19.6, z = -3.55, sq = w => rect(x, z, w, w), urn = (f, X0, Z0, y) => f.lathe(X0, Z0, [[0.3, y], [0.3, y + 0.3], [0.12, y + 0.45], [0.34, y + 0.9], [0.1, y + 1.3], [0, y + 1.6]], stone, { n: 8 }); f.prism(sq(7.8), 5, 23.4, stone, { top: false, plain: true }); f.band(sq(7.8), 23.2, 1, 0.95, stone); n.band(sq(7.8), 22.7, 0.5, 0.45, stone); f.cap(sq(7.8), 24.2, stone);
  f.prism(sq(5), 24.2, 31.6, hollow, { plain: true, top: false }); // the shade inside the belfry
  for (let i = 0; i < 4; i++) { const g = f.at(x, z, i * 90), m = g.near; g.arches([-3.4, 3.4], [3.4, 3.4], 24.2, 32.2, stone, { n: 1, w: 3.3, spring: 3.7, depth: 0.7, back: false }); for (const t of [-1, 1]) { m.column(t * 1.45, 3.05, 24.2, 27.9, 0.24, stone, { n: 8, order: 'tuscan' }); for (const u of [2.15, 3.05]) slab(m, t * u, 3.5, 0.5, 0.25, 24.2, 31.4, stone, { sides: j => j === 2 ? false : null }); } }
  f.band(sq(6.8), 32, 1.1, 0.95, stone); n.band(sq(6.8), 31.4, 0.6, 0.45, stone); f.cap(sq(6.8), 33.1, stone); for (const u of [-3.6, 3.6]) for (const v of [-3.6, 3.6]) urn(n, x + u, z + v, 33.1);
  f.cyl(x, z, 3.2, 33, 33.9, stone, { n: 16 }); f.dome(x, z, 3.05, 33.9, 3.9, stone, { n: 16, m: 5 }); f.lathe(x, z, [[0.5, 37.6], [0.35, 38.3], [0.5, 38.5], [0, 38.8]], stone, { n: 8 }); slab(f, x, z, 0.16, 0.16, 38.6, 41, brown); slab(f, x, z, 0.16, 1.3, 40, 40.18, brown);
  // the front on the square: a tall arch with a rose window in a pedimented middle, three doors
  const g = f.at(-24, z, -90), m = g.near, moulding = (r0, r1, y, d) => { const at = (r, i) => [r * Math.cos(i / 8 * Math.PI), y + r * Math.sin(i / 8 * Math.PI), d]; for (let i = 0; i < 8; i++) { m.face([at(r0, i), at(r1, i), at(r1, i + 1), at(r0, i + 1)], stone, { flags: k.F.TRIM, out: [0, 0, 1] }); m.face([at(r1, i), at(r1, i + 1), [at(r1, i + 1)[0], at(r1, i + 1)[1], 0.7], [at(r1, i)[0], at(r1, i)[1], 0.7]], stone, { flags: k.F.TRIM, out: [Math.cos((i + 0.5) / 8 * Math.PI), Math.sin((i + 0.5) / 8 * Math.PI), 0] }); } }, gab = (w, y, h, d, X0 = 0) => { m.face([[X0 - w / 2, y, d], [X0 + w / 2, y, d], [X0, y + h, d]], stone, { flags: k.F.TRIM, out: [0, 0, 1] }); for (const t of [-1, 1]) m.face([[X0 + t * w / 2, y, d], [X0, y + h, d], [X0, y + h, 0], [X0 + t * w / 2, y, 0]], stone, { flags: k.F.TRIM, out: [t, 1, 0] }); m.face([[X0 - w / 2, y, d], [X0 + w / 2, y, d], [X0 + w / 2, y, 0], [X0 - w / 2, y, 0]], stone, { flags: k.F.TRIM, out: [0, -1, 0] }); };
  slab(g, 0, 0.35, 9.6, 0.7, -1.5, 16.4, stone, { sides: j => j === 2 ? false : null }); g.at(0, 0.1, 90).gable(0, 0, 1.4, 9.6, 16.4, 2.7, stone, { ov: 0.5 }); m.band(rect(0, 0.35, 9.6, 0.7), 15.7, 0.7, 0.4, stone);
  g.open(0, 10.6, 0.7, 2.7, 2.7, rose, { m: 0, proud: 0.05 }); moulding(2.05, 2.7, 11.95, 0.86); moulding(2.7, 3.35, 11.95, 1); for (const t of [-1, 1]) { slab(m, t * 7.95, 0.3, 6.3, 0.6, 12, 13.1, stone, { roof: stone }); slab(m, t * 7.95, 0.4, 6.6, 0.8, 12.75, 13.1, stone); urn(m, t * 10.4, 0.2, 13.1); urn(m, t * 4.9, 0.3, 16.5); slab(m, t * 4.2, 0.75, 1.5, 0.9, 12, 13.1, stone); }
  for (const X0 of [-7.6, 0, 7.6]) { const d = X0 ? 0.3 : 0.7; if (X0) slab(g, Math.sign(X0) * 7.4, 0.15, 5.2, 0.3, -1.5, 12.1, stone, { sides: j => j ? false : null }); g.open(X0, 1.4, d, 1.7, 3, door, { m: 0.2, proud: 0.12 }); gab(3, 4.9, 1, d + 0.4, X0); g.open(X0, 6.4, d, 1.3, 3, arched, { rise: 0.65, m: 0.28, proud: 0.12 }); }
  for (const X0 of [-4.2, 4.2, -10.4, 10.4]) { const d = Math.abs(X0) < 5 ? 0.7 : 0.12; slab(g, X0, d + 0.05, 0.9, 0.5, -1.5, 12.1, stone, { sides: j => j === 2 ? false : null }); slab(m, X0, d + 0.2, 1.15, 0.45, 11.2, 12, stone); }
  g.face([[4.7, 12.5, -0.83], [5.4, 12.5, -0.83], [5.4, 15.05, -0.83], [4.7, 15.38, -0.83]], stone, { flags: k.F.PLAIN, out: [0, 0, 1] }); // the right half gable, as far as the middle
  slab(g, 0, 1.6, 22, 1.8, -1.5, 1.4, brown); g.at(0, 2.5, 0, 0.12).steps(0, 0, 20, 8, brown);
}

function belfries(k) { // the corner towers of Saint Stanislaus (State and Eld Streets) and Saint Anthony's (Washington Avenue)
  k.home(1000, -195); let f = k.at(...STAN); const buff = k.style('brownBrick', { ...BUFF, roof: '#7f9a8e', roofMat: 'metal', win: none }), louvre = { type: 'louvre' }, slats = k.style('brownBrick', { ...BUFF, doorCol: '#6d6557', win: louvre }), light = k.style('brownBrick', { ...BUFF, win: { type: 'arched' } });
  const x = -9.8, z = 21.4, a = rect(x, z, 6.4, 6.4), b = rect(x, z, 5.8, 5.8); f.prism(a, -1.5, 23.6, buff, { plain: true, top: false }); f.band(a, 22.9, 0.7, 0.3, buff); f.cap(a, 23.6, buff); f.prism(b, 23.6, 30, buff, { plain: true, top: false }); f.band(b, 29.4, 0.7, 0.35, buff); f.spire(offset(b, 0.3), 30.1, 35.4, buff);
  for (let i = 0; i < 4; i++) { const g = f.at(x, z, i * 90); for (const t of [-1, 1]) { g.open(t * 1.25, 24.6, 2.9, 1.2, 3.9, slats, { rise: 0.6, m: 0.16, proud: 0.1 }); slab(g, t * 3.05, 3.05, 1, 1, -1.5, 22.4, buff); } if (i !== 2) g.open(0, 12, 3.2, 1.3, 4.6, light, { rise: 0.65, m: 0.18, proud: 0.1 }); }
  const own = k.style(...styles.w230176707), roof = (...P) => f.face(P, own, { flags: k.F.ROOF, out: [0, 1, 0] }); // the west transept again
  f.wall([-10, -10.1], [-10, -0.7], -1.5, 14.6, own); f.wall([-4.7, -10.1], [-10, -10.1], 7, 14.6, own, { low: 8.4 }); f.face([[-10, 14.6, -10.1], [-10, 14.6, -0.7], [-10, 20.2, -5.3]], own, { flags: k.F.PLAIN, out: [-1, 0, 0] });
  roof([-10.3, 20.25, -5.3], [0, 20.25, -5.3], [0, 20.1, -5.5], [-4.7, 14.6, -10.1], [-4.7, 14.3, -10.4], [-10.3, 14.3, -10.4]); roof([-10.3, 20.25, -5.3], [-8.6, 20.25, -5.3], [-10.3, 14.4, -0.4]);
  f.wall([-6.7, 23.27], [0, 23.27], -1.5, [12.33, 20.1], own, { foot: 0 }); f.wall([0, 23.27], [0.64, 23.27], -1.5, [20.1, 19.36], own, { plain: true }); f.wall([-10, -0.7], [-10, 18.4], -1.5, 8.5, own, { foot: 0 }); // the nave's west slope, and the walls under it as far as the tower
  roof([0, 20.15, 23.47], [0, 20.2, -5.3], [-5.5, 13.74, 0.1], [-9, 9.67, 0.1], [-10.2, 8.27, 0.1], [-10.2, 8.27, 23.47]); roof([-10.2, 8.27, 0.1], [-9, 9.67, 0.1], [-9, 9.67, -0.7], [-10.2, 8.27, -0.7]); roof([0, 20.12, 22.66], [0, 20.15, 23.47], [0.87, 19.1, 23.47]);
  f.near.face([[-7.2, 11.4, 23.27], [0, 19.8, 23.27], [0, 20.15, 23.47], [-7.4, 11.53, 23.47]], own, { flags: k.F.TRIM, out: [0, 0, 1] }); f.near.face([[-10, 8.1, -0.7], [-10, 8.1, 18.4], [-10.2, 8.27, 18.4], [-10.2, 8.27, -0.7]], own, { flags: k.F.TRIM, out: [-1, 0, 0] });
  k.home(-332, 1002); f = k.at(...TONY); const red = k.style('georgian', { ...BRICK, win: none }), dark = k.style('georgian', { ...BRICK, doorCol: '#6a5f55', win: louvre }), c = rect(-7.6, 14.2, 5.8, 6); f.prism(c, -1.5, 20.3, red, { plain: true, top: false }); f.band(c, 15.3, 0.4, 0.25, red); f.band(c, 19.8, 0.7, 0.5, red); f.spire(offset(c, 0.55), 20.5, 23, red);
  for (let i = 0; i < 4; i++) { const g = f.at(-7.6, 14.2, i * 90), d = i % 2 ? 2.9 : 3; for (const t of [-1, 1]) g.open(t * 1.15, 16.2, d, 1.2, 2.9, dark, { rise: 0.6, m: 0.16, proud: 0.1 }); }
}

export function build(k) { for (const make of [stateStreet, saintMichael, belfries]) make(k); }
